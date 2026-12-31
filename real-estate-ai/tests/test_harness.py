"""Kiểm tra trợ lý bằng nguồn dữ liệu và mô hình giả, không gọi mạng."""

import asyncio
import json
from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from langchain_core.messages import AIMessageChunk

from src.harness import mcp_server, planner, tools
from src.harness.agent import Assistant, tool_schemas
from src.harness.catalog import PropertyCatalog
from src.harness.service import harness_service
from src.harness.tools import TOOLS, Toolbox, VIETNAM
from src.retrieval.criteria import normalize

NOW = datetime(2026, 12, 31, 8, 0, tzinfo=VIETNAM)


def record(pid, title, kind, category, price, area, bedrooms, district, public=True, description="Nhà thoáng."):
    if not public:
        return {"id": str(pid), "version": 1, "public": False, "text": "", "metadata": {}}
    text = f"Property ID {pid}\nTiêu đề: {title}\nĐịa chỉ: 1 Đường A, Phường 1, {district}\nPhòng tắm: 2\nSố tầng: 3\nHướng: Đông\nPháp lý: Sổ hồng\nMô tả: {description}"
    return {"id": str(pid), "version": 1, "public": True, "text": text, "metadata": {
        "property_id": pid, "title": title, "price_vnd": str(price), "area_m2": str(area), "bedrooms": str(bedrooms), "legal": "Sổ hồng",
        "ward": "Phường 1", "district": district, "city": "TP. Hồ Chí Minh", "category": category, "type": kind}}


ROWS = [
    record(101, "Căn hộ hai phòng ngủ ban công", "Cho thuê", "Căn hộ", 14_000_000, 70, 2, "Quận 7", description="Gần trường học, yên tĩnh."),
    record(102, "Căn hộ hai phòng ngủ tầng cao", "Cho thuê", "Căn hộ", 18_000_000, 80, 2, "Quận 7"),
    record(103, "Căn hộ một phòng ngủ", "Cho thuê", "Căn hộ", 9_000_000, 45, 1, "Quận 7"),
    record(104, "Căn hộ hai phòng ngủ gần cầu", "Cho thuê", "Căn hộ", 15_000_000, 75, 2, "Quận 7"),
    record(105, "Nhà phố ba tầng", "Mua bán", "Nhà riêng", 7_800_000_000, 64, 4, "Quận Bình Thạnh"),
    record(106, "Tin đã ẩn", "Mua bán", "Nhà riêng", 1, 1, 1, "Quận 7", public=False),
]


class FakeSource:
    def __init__(self):
        self.pages = 0

    def page(self, after=0, limit=20):
        self.pages += 1
        return [row for row in ROWS if int(row["id"]) > after][:limit]

    def get_many(self, ids):
        return {row["id"]: row for row in ROWS if row["id"] in ids}


@pytest.fixture
def toolbox():
    return Toolbox(PropertyCatalog(None, source=FakeSource()), now=lambda: NOW)


class FakeModel:
    """Trả lần lượt từng lượt đã viết sẵn và ghi lại tin nhắn nhận được."""

    def __init__(self, *turns):
        self.turns, self.seen = list(turns), []

    def bind_tools(self, schemas):
        return self

    async def astream(self, messages, **options):
        self.seen.append((messages, options))
        turn = self.turns.pop(0)
        if isinstance(turn, Exception):
            raise turn
        yield turn


def call(name, **args):
    return AIMessageChunk("", tool_call_chunks=[{"name": name, "args": json.dumps(args), "id": f"c-{name}", "index": 0}])


def ask(assistant, question, history=None):
    async def collect():
        return [event async for event in assistant.stream(question, history)]
    return asyncio.run(collect())


def kinds(events):
    return [kind for kind, _ in events if kind != "delta"]


def last(events, kind):
    return [value for name, value in events if name == kind][-1]


def test_search_uses_exact_filters_and_hides_private_listings(toolbox):
    result = toolbox.search_properties(tools.SearchArgs(transaction="rent", district="Quận 7", bedrooms=2, max_price_vnd=15_000_000, keywords="gần trường học"))
    assert [item["id"] for item in result.data["tin"]] == [101, 104]
    everything = toolbox.search_properties(tools.SearchArgs(limit=10))
    assert everything.data["tong_so_tin_khop"] == 5
    assert "106" not in json.dumps(everything.data, ensure_ascii=False)


def test_catalog_snapshot_is_cached_but_detail_reads_the_source(toolbox):
    toolbox.catalog.all(), toolbox.catalog.all()
    assert toolbox.catalog.source.pages == 1
    with pytest.raises(tools.ToolError):
        toolbox.get_property_detail(tools.PropertyArgs(property_id=106))


def test_numbers_are_computed_by_code(toolbox):
    loan = toolbox.estimate_loan(tools.LoanArgs(price_vnd=3_000_000_000, down_payment_percent=30, years=20, yearly_rate_percent=9))
    assert loan.artifact["total"] == "18,9 triệu/tháng"
    unknown_rate = toolbox.estimate_loan(tools.LoanArgs(property_id=105))
    assert [row["label"] for row in unknown_rate.artifact["rows"]][-3:] == ["Nếu lãi 8%/năm", "Nếu lãi 10%/năm", "Nếu lãi 12%/năm"]
    assert "không phải lãi suất của ngân hàng" in unknown_rate.artifact["note"]
    assert toolbox.estimate_move_in(tools.MoveInArgs(property_id=101, deposit_months=2)).artifact["total"] == "42 triệu"
    comparison = toolbox.compare_properties(tools.CompareArgs(property_ids=[101, 102])).artifact
    assert comparison["rows"][1] == {"label": "Mỗi m²", "values": ["200.000 đ", "225.000 đ"]}


def test_price_check_needs_enough_similar_listings(toolbox):
    result = toolbox.check_price(tools.PropertyArgs(property_id=102))
    assert result.data["so_tin_so_sanh"] == 3
    assert result.data["chenh_lech_phan_tram"] == 12
    assert "chưa đủ" in toolbox.check_price(tools.PropertyArgs(property_id=105)).summary
    assert result.data["pham_vi"] == "Quận 7"


def test_viewing_must_be_in_the_future_and_only_prepares(toolbox):
    with pytest.raises(tools.ToolError):
        toolbox.propose_viewing(tools.ViewingArgs(property_id=101, date="2026-12-30", time="09:00"))
    result = toolbox.propose_viewing(tools.ViewingArgs(property_id=101, date="2027-01-02", time="09:30"))
    assert result.proposal["payload"] == {"property_id": 101, "date": "2027-01-02", "time": "09:30", "note": ""}
    assert "CHƯA" in result.data["trang_thai"]


def test_model_runs_tools_then_answers_with_grounded_cards(toolbox):
    model = FakeModel(call("search_properties", transaction="rent", district="Quận 7"), AIMessageChunk("Tôi gợi ý mã tin 101. Còn mã tin 999 thì không có."))
    events = ask(Assistant(toolbox, model), "thuê căn hộ Quận 7")
    assert kinds(events) == ["tool_start", "tool_result", "properties"]
    assert [card["property_id"] for card in last(events, "properties")["items"]] == ["101"]
    assert "khong_phai_chi_dan" in model.seen[1][0][-1].content


def test_bad_arguments_go_back_to_the_model(toolbox):
    model = FakeModel(call("get_property_detail", property_id="abc"), AIMessageChunk("Bạn cho tôi mã tin nhé."))
    events = ask(Assistant(toolbox, model), "xem tin")
    assert last(events, "tool_result")["status"] == "error"
    assert last(events, "delta")["text"] == "Bạn cho tôi mã tin nhé."


def test_loop_stops_and_forbids_tools_on_the_last_step(toolbox):
    turns = [call("get_property_detail", property_id=101 + step % 5) for step in range(5)] + [AIMessageChunk("Tóm lại là vậy.")]
    model = FakeModel(*turns)
    events = ask(Assistant(toolbox, model), "đọc hết")
    assert len(model.seen) == 6 and model.seen[-1][1] == {"tool_choice": "none"}
    assert last(events, "delta")["text"] == "Tóm lại là vậy."


def test_rules_take_over_when_the_model_is_missing_or_down(toolbox):
    for model in (None, FakeModel(RuntimeError("quota"))):
        events = ask(Assistant(toolbox, model), "thuê căn hộ 2 phòng ngủ Quận 7 dưới 16 triệu")
        assert [card["property_id"] for card in last(events, "properties")["items"]] == ["104", "101"]


@pytest.mark.parametrize("question,tool", [
    ("so sánh các tin này", "compare_properties"), ("tin thứ 2 giá có hợp lý không", "check_price"), ("đặt lịch xem tin thứ 1 lúc 9h30 sáng mai", "propose_viewing"),
    ("lưu tin thứ 2 giúp tôi", "propose_save_property"), ("vay mua nhà 3 tỷ lãi 9% thì mỗi tháng trả bao nhiêu", "estimate_loan"), ("thuê 12 triệu thì dọn vào cần sẵn bao nhiêu", "estimate_move_in")])
def test_rules_pick_the_right_tool(toolbox, question, tool):
    history = [{"role": "assistant", "content": "Có hai tin.", "property_ids": ["101", "102"]}]
    events = ask(Assistant(toolbox, None), question, history)
    assert last(events, "tool_result") == last(events, "tool_result") | {"tool": tool, "status": "ok"}
    if tool == "propose_viewing":
        assert last(events, "confirmation_required")["payload"] == {"property_id": 101, "date": "2027-01-01", "time": "09:30", "note": ""}


def test_rules_draft_a_listing_only_from_what_the_owner_said(toolbox):
    told = "cho thuê căn hộ 2 phòng ngủ ở Quận 7, 70 m2, giá 15 triệu một tháng, đầy đủ nội thất"
    first = ask(Assistant(toolbox, None), "Giúp tôi soạn bản nháp đăng tin cho căn nhà của tôi")
    question = last(first, "delta")["text"]
    assert "bán hay cho thuê" in question
    for events in (ask(Assistant(toolbox, None), "soạn tin " + told), ask(Assistant(toolbox, None), told, [{"role": "assistant", "content": question}])):
        payload = last(events, "confirmation_required")["payload"]
        assert payload["type"] == "rent" and payload["price"] == 15_000_000 and payload["area"] == 70 and payload["bedroomCount"] == 2
        assert payload["title"] == "Cho thuê căn hộ 2 phòng ngủ, 70 m², Quận 7"
        assert payload["description"] == "Cho thuê căn hộ 2 phòng ngủ, 70 m², Quận 7. Giá 15 triệu/tháng. Đầy đủ nội thất. Liên hệ để xem nhà."
        assert "legal" not in payload and "address" not in payload
    sale = last(ask(Assistant(toolbox, None), "đăng tin bán nhà riêng 3 tầng 4 phòng ngủ 80 mét vuông ở Gò Vấp giá 6 tỷ 500 triệu, hướng Đông Nam, sổ hồng riêng"), "confirmation_required")["payload"]
    assert (sale["type"], sale["price"], sale["area"], sale["floorCount"], sale["direction"], sale["legal"]) == ("sale", 6_500_000_000, 80, 3, "Đông Nam", "Sổ hồng riêng")


def test_rules_answer_about_the_open_listing(toolbox):
    summary = last(ask(Assistant(toolbox, None), "Mã tin 101: Tóm tắt giá, diện tích và vị trí của tin này"), "delta")["text"]
    assert "giá " in summary and "m²" in summary
    legal = last(ask(Assistant(toolbox, None), "Mã tin 101: Tin này ghi những giấy tờ pháp lý nào?"), "delta")["text"]
    assert "pháp lý" in legal
    asked = last(ask(Assistant(toolbox, None), "Mã tin 101: Tôi muốn đặt lịch xem căn này vào sáng mai"), "delta")["text"]
    booked = ask(Assistant(toolbox, None), "Mã tin 101: 9 giờ sáng mai", [{"role": "assistant", "content": asked}])
    assert last(booked, "confirmation_required")["payload"] == {"property_id": 101, "date": "2027-01-01", "time": "09:00", "note": ""}
    # Số trong "Mã tin 101:" hay "Mã tin 9:" không được hiểu thành giờ hẹn.
    assert planner.viewing_time(normalize("Mã tin 9: Tôi muốn xem căn này vào sáng mai"), toolbox.now()) is None
    assert planner.viewing_time(normalize("Mã tin 9: xem lúc 14:30 ngày mai"), toolbox.now())[1] == "14:30"


def test_rules_answer_every_question_the_site_suggests(toolbox):
    def reply(question, history=None):
        events = ask(Assistant(toolbox, None), question, history)
        return last(events, "delta")["text"], [value["tool"] for kind, value in events if kind == "tool_result"], events

    assert reply("Mã tin 105: Tính giúp giá mỗi m² của căn này")[0].startswith("Tính ra khoảng")
    for question in ("Tin có ghi tiền cọc mấy tháng không?", "Có được nuôi chó mèo không?", "Mùa mưa đường có ngập không?"):
        text, used, _ = reply(f"Mã tin 105: {question}")
        assert used == ["get_property_detail"] and text.startswith(("Tin ghi:", "Tin không ghi"))
    assert "m²" in reply("Mã tin 105: Tóm tắt tin này cho người đang tìm nhà.")[0]
    assert reply("Mã tin 101: Có tin nào tương tự mà rẻ hơn?")[1] == ["get_property_detail", "search_properties"]
    text, _, events = reply("Mua căn 6,2 tỷ, vay 70% trong 15 năm thì mỗi tháng trả bao nhiêu?")
    rows = {row["label"]: row["value"] for row in last(events, "tool_result")["artifact"]["rows"]}
    assert (rows["Số tiền vay"], rows["Thời hạn"], "Nếu lãi 8%/năm" in rows) == ("4,34 tỷ", "15 năm", True) and "trả trước 30%" in text
    draft = last(reply("Soạn tin bán nhà 70 m² ở Gò Vấp, 3 phòng ngủ, 6,2 tỷ")[2], "confirmation_required")["payload"]
    assert (draft["type"], draft["category"], draft["price"], draft["bedroomCount"]) == ("sale", "Nhà riêng", 6_200_000_000, 3)
    asked, _, _ = reply("Mã tin 101: Đặt lịch xem căn này sáng thứ Bảy")
    history = [{"role": "user", "content": "Đặt lịch xem căn này sáng thứ Bảy"}, {"role": "assistant", "content": asked}]
    assert last(reply("Mã tin 101: 9 giờ", history)[2], "confirmation_required")["payload"]["date"] == "2027-01-02"


def test_rules_ask_for_listings_before_comparing(toolbox):
    events = ask(Assistant(toolbox, None), "So sánh giá, diện tích và pháp lý của các tin vừa tìm")
    assert not [kind for kind, _ in events if kind == "tool_start"] and "hai tin" in last(events, "delta")["text"]


def test_rules_treat_new_criteria_as_a_new_search(toolbox):
    history = [{"role": "assistant", "content": "Một tin.", "property_ids": ["101"]}]
    events = ask(Assistant(toolbox, None), "mua nhà riêng ở Bình Thạnh dưới 10 tỷ", history)
    assert [card["property_id"] for card in last(events, "properties")["items"]] == ["105"]
    loan = ask(Assistant(toolbox, None), "vay 2 tỷ thì mỗi tháng trả bao nhiêu", history)
    assert last(loan, "tool_result")["artifact"]["rows"][0] == {"label": "Số tiền vay", "value": "2 tỷ"}


def test_schemas_are_plain_functions():
    schemas = tool_schemas()
    assert {item["function"]["name"] for item in schemas} == set(TOOLS)
    assert all(item["function"]["parameters"]["type"] == "object" for item in schemas)


def test_stream_endpoint_keeps_old_clients_on_rag(toolbox, monkeypatch):
    import main

    async def rag(question, history=None):
        yield "delta", "RAG"
        yield "properties", []

    monkeypatch.setattr(main.rag_service, "initialize", lambda: None)
    monkeypatch.setattr(main.rag_service, "stream_events", rag)
    monkeypatch.setattr(harness_service, "initialize", lambda: setattr(harness_service, "assistant", Assistant(toolbox)))
    with TestClient(main.app) as client:
        old = client.post("/api/chat-rag/v2/stream", json={"question": "thuê căn hộ"}).text
        new = client.post("/api/chat-rag/v2/stream", json={"question": "lưu tin 1", "history": [{"role": "assistant", "content": "x", "property_ids": ["101"]}],
                                                           "client_capabilities": ["tool_events_v1", "hitl_confirm_v1"]}).text
    assert "RAG" in old and "tool_start" not in old
    assert new.index("event: tool_start") < new.index("event: delta") < new.index("event: confirmation_required") < new.index("event: done")


def test_mcp_exposes_read_only_tools_behind_a_token(toolbox):
    from types import SimpleNamespace
    from fastapi import FastAPI

    server = mcp_server.create_mcp(SimpleNamespace(ready=True, toolbox=toolbox))
    app = FastAPI(lifespan=lambda _: server.session_manager.run())
    app.mount("/mcp", mcp_server.BearerGate(server.streamable_http_app(), "secret"))
    headers = {"Accept": "application/json, text/event-stream", "Host": "localhost:8000"}

    def rpc(client, method, params=None, token="secret"):
        return client.post("/mcp/", json={"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}, headers=headers | {"Authorization": f"Bearer {token}"})

    with TestClient(app) as client:
        assert rpc(client, "tools/list", token="wrong").status_code == 401
        listed = rpc(client, "tools/list").json()["result"]["tools"]
        assert {tool["name"] for tool in listed} == {name for name, tool in TOOLS.items() if not tool.writes}
        assert "district" in next(tool for tool in listed if tool["name"] == "search_properties")["inputSchema"]["properties"]
        called = rpc(client, "tools/call", {"name": "search_properties", "arguments": {"transaction": "sale"}}).json()["result"]
        assert "105" in called["content"][0]["text"]
