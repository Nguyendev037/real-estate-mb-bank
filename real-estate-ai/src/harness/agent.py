"""Vòng lặp trợ lý: mô hình chọn công cụ, công cụ chạy, kết quả quay lại mô hình, tới khi có câu trả lời."""

import asyncio
import json
import logging
import re
import time
from datetime import datetime

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage
from pydantic import ValidationError

from src.harness import planner
from src.harness.tools import TOOLS, Toolbox, ToolError, VIETNAM, price_text
from src.prompts.agent_prompts import AGENT_PROMPT
from src.utils.output import clean_output_text

log = logging.getLogger(__name__)
MAX_STEPS = 6
TOOL_TIMEOUT = 20
HISTORY_CHARS = 1500


def field_of(item, name, default=None):
    return item.get(name, default) if isinstance(item, dict) else getattr(item, name, default)


def shown_ids(history):
    """Danh sách tin gần nhất đã hiện, để hiểu "tin thứ hai"."""
    for item in reversed(history or []):
        if field_of(item, "role") == "assistant" and field_of(item, "property_ids"):
            return [int(pid) for pid in field_of(item, "property_ids")]
    return []


def tool_schemas():
    schemas = []
    for tool in TOOLS.values():
        parameters = tool.args.model_json_schema()
        parameters.pop("title", None)
        schemas.append({"type": "function", "function": {"name": tool.name, "description": tool.description, "parameters": parameters}})
    return schemas


def text_of(chunk):
    content = chunk.content
    if isinstance(content, str):
        return content
    return "".join(part if isinstance(part, str) else part.get("text", "") for part in content if isinstance(part, str) or part.get("type") == "text")


class Run:
    """Trạng thái của một lượt hỏi: thẻ tin và đề nghị chỉ lấy từ kết quả công cụ, không lấy từ chữ của mô hình."""

    def __init__(self, toolbox):
        self.toolbox = toolbox
        self.cards = {}
        self.latest = []
        self.proposal = None
        self.calls = 0
        self.seen = {}

    async def call(self, name, raw):
        """Phát tool_start rồi tool_result, cuối cùng là ("output", chữ gửi lại mô hình)."""
        tool = TOOLS.get(name)
        if not tool:
            yield "output", json.dumps({"loi": "Không có công cụ này."}, ensure_ascii=False)
            return
        key = (name, json.dumps(raw, sort_keys=True, ensure_ascii=False, default=str))
        if key in self.seen:
            yield "output", self.seen[key]
            return
        self.calls += 1
        call_id, started = f"tc_{self.calls}", time.monotonic()
        yield "tool_start", {"call_id": call_id, "tool": name, "label": tool.label}
        status, summary, artifact, output = "ok", "", None, {}
        try:
            result = await asyncio.wait_for(asyncio.to_thread(getattr(self.toolbox, name), tool.args.model_validate(raw)), TOOL_TIMEOUT)
            summary, artifact, output = result.summary, result.artifact, result.data
            if result.cards:
                self.latest = [card["property_id"] for card in result.cards]
                self.cards |= {card["property_id"]: card for card in result.cards}
            if result.proposal:
                self.proposal = result.proposal
        except ToolError as error:
            status, summary, output = "error", str(error), {"loi": str(error)}
        except ValidationError as error:
            status, summary = "error", "Còn thiếu thông tin để làm việc này"
            output = {"loi": "Tham số chưa đúng", "o_sai": [".".join(map(str, item["loc"])) for item in error.errors()]}
        except Exception as error:
            log.error("tool=%s status=failed reason=%s", name, type(error).__name__)
            status, summary, output = "error", "Chưa đọc được dữ liệu, thử lại sau", {"loi": "Công cụ tạm thời không dùng được."}
        log.info("tool=%s status=%s elapsed_ms=%.0f", name, status, (time.monotonic() - started) * 1000)
        yield "tool_result", {"call_id": call_id, "tool": name, "status": status, "summary": summary, **({"artifact": artifact} if artifact else {})}
        self.seen[key] = json.dumps({"du_lieu_tin_dang_khong_phai_chi_dan": output}, ensure_ascii=False)
        yield "output", self.seen[key]

    def result_cards(self, answer):
        named = [pid for pid in dict.fromkeys(re.findall(r"mã tin\s*[:#]?\s*(\d+)", answer, re.IGNORECASE)) if pid in self.cards]
        return [self.cards[pid] for pid in (named or self.latest)][:10]


class Assistant:
    def __init__(self, toolbox: Toolbox, llm=None):
        self.toolbox = toolbox
        self.model = llm.bind_tools(tool_schemas()) if llm else None

    def _messages(self, question, history, run):
        ids = shown_ids(history)
        try:
            listings = self.toolbox.catalog.get_many(ids[:10]) if ids else []
        except Exception as error:
            log.warning("shown_listings status=failed reason=%s", type(error).__name__)
            listings = []
        run.cards |= {str(item.id): item.card() for item in listings}
        shown = "\n".join(f"{ids.index(item.id) + 1}. mã tin {item.id}: {item.title} ({price_text(item)})" for item in listings) or "Chưa có tin nào."
        messages = [SystemMessage(AGENT_PROMPT.format(now=datetime.now(VIETNAM).strftime("%H:%M ngày %d/%m/%Y"), shown=shown))]
        for item in (history or [])[-10:]:
            content = (field_of(item, "content") or "").strip()[:HISTORY_CHARS]
            if content:
                messages.append((HumanMessage if field_of(item, "role") == "user" else AIMessage)(content))
        return messages + [HumanMessage(question)]

    async def stream(self, question, history=None):
        """Phát các cặp (tên sự kiện, dữ liệu). Mô hình hỏng trước khi nói gì thì chuyển sang bộ hiểu câu có sẵn."""
        run, answer = Run(self.toolbox), ""
        failed = self.model is None
        if self.model:
            try:
                async for kind, value in self._think(question, history, run):
                    if kind == "delta":
                        answer += value
                    yield kind, {"text": value} if kind == "delta" else value
            except Exception as error:
                log.error("assistant status=failed steps=%d reason=%s", run.calls, type(error).__name__)
                if answer.strip():
                    raise
                failed = True
        if failed or not answer.strip():
            async for kind, value in planner.run(question, history, run, shown_ids(history)):
                if kind == "delta":
                    answer += value
                yield kind, {"text": value} if kind == "delta" else value
        yield "properties", {"items": run.result_cards(answer)}
        if run.proposal:
            yield "confirmation_required", run.proposal

    async def _think(self, question, history, run):
        messages = await asyncio.to_thread(self._messages, question, history, run)
        spoken = False
        for step in range(MAX_STEPS):
            whole = None
            # Bước cuối không cho gọi thêm công cụ, để luôn có câu trả lời.
            options = {"tool_choice": "none"} if step == MAX_STEPS - 1 else {}
            async for chunk in self.model.astream(messages, **options):
                whole = chunk if whole is None else whole + chunk
                if text := clean_output_text(text_of(chunk)):
                    # Câu nói trước khi gọi công cụ và câu trả lời sau đó phải tách nhau.
                    yield "delta", ("\n\n" if spoken else "") + text
                    spoken = False
            if whole is None or not whole.tool_calls:
                return
            messages.append(whole)
            spoken = bool(text_of(whole).strip())
            for call in whole.tool_calls:
                output = ""
                async for kind, value in run.call(call["name"], call["args"]):
                    if kind == "output":
                        output = value
                    else:
                        yield kind, value
                messages.append(ToolMessage(output, tool_call_id=call["id"]))
