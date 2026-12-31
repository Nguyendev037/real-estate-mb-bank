/** Các sự kiện trợ lý phát ra trong lúc làm việc. Dữ liệu đến từ mạng nên phải kiểm từng trường trước khi dùng. */

export type ToolArtifact =
  | { type: "comparison"; items: { property_id: string; title: string }[]; rows: { label: string; values: string[] }[] }
  | { type: "breakdown"; title: string; total: string; rows: { label: string; value: string }[]; note?: string };

export interface AssistantStep {
  id: string;
  tool: string;
  label: string;
  status: "running" | "done" | "failed";
  /** Kết quả gọn trong một dòng, ví dụ "Thấy 4 tin khớp". */
  summary?: string;
  artifact?: ToolArtifact;
}

export type ActionKind = "save_property" | "book_viewing" | "draft_listing";

/** Việc trợ lý đề nghị làm giúp. Chỉ chạy sau khi người dùng bấm đồng ý, bằng phiên đăng nhập của chính họ. */
export interface AssistantProposal {
  id: string;
  kind: ActionKind;
  title: string;
  fields: { label: string; value: string }[];
  notice?: string;
  payload: Record<string, unknown>;
  status: "waiting" | "running" | "done" | "cancelled" | "failed";
  /** Câu báo kết quả hoặc lý do chưa làm được. */
  result?: string;
}

export type AgentEvent =
  | { type: "step"; step: AssistantStep }
  | { type: "proposal"; proposal: AssistantProposal };

type Json = Record<string, unknown>;
const text = (value: unknown, max = 300) => (typeof value === "string" ? value.slice(0, max) : "");
const list = (value: unknown, max = 12) => (Array.isArray(value) ? value.slice(0, max).filter((item): item is Json => Boolean(item) && typeof item === "object") : []);
const pairs = (value: unknown) => list(value).map((item) => ({ label: text(item.label), value: text(item.value, 600) })).filter((item) => item.label);

function artifact(value: unknown): ToolArtifact | undefined {
  if (!value || typeof value !== "object") return undefined;
  const data = value as Json;
  if (data.type === "comparison") {
    const items = list(data.items, 4).map((item) => ({ property_id: text(item.property_id), title: text(item.title) })).filter((item) => /^[1-9]\d*$/.test(item.property_id));
    const rows = list(data.rows).map((row) => ({ label: text(row.label), values: Array.isArray(row.values) ? row.values.slice(0, items.length).map((cell) => text(cell)) : [] }));
    return items.length > 1 ? { type: "comparison", items, rows } : undefined;
  }
  if (data.type === "breakdown") return { type: "breakdown", title: text(data.title), total: text(data.total), rows: pairs(data.rows), note: text(data.note) || undefined };
  return undefined;
}

const KINDS: ActionKind[] = ["save_property", "book_viewing", "draft_listing"];

export const AGENT_EVENTS = ["tool_start", "tool_result", "confirmation_required"];

export function readAgentEvent(name: string, data: Json): AgentEvent | undefined {
  if (name === "confirmation_required") {
    const kind = KINDS.find((item) => item === data.action);
    if (!kind || !text(data.confirmation_id)) return undefined;
    return {
      type: "proposal",
      proposal: {
        id: text(data.confirmation_id), kind, title: text(data.title), fields: pairs(data.fields), notice: text(data.notice) || undefined,
        payload: data.payload && typeof data.payload === "object" ? data.payload as Json : {}, status: "waiting",
      },
    };
  }
  const id = text(data.call_id);
  if (!id) return undefined;
  return {
    type: "step",
    step: {
      id, tool: text(data.tool), label: text(data.label),
      status: name === "tool_start" ? "running" : data.status === "ok" ? "done" : "failed",
      summary: text(data.summary) || undefined, artifact: artifact(data.artifact),
    },
  };
}
