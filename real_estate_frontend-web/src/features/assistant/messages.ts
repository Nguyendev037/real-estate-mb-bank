import type { AgentEvent, AssistantProposal, AssistantStep } from "../../services/api/chat/agentEvents";
import type { ChatHistoryItem, ChatProperty } from "../../services/api/chat/chatApi";

export interface AssistantMessage extends ChatHistoryItem {
  id: string;
  isError?: boolean;
  pending?: boolean;
  /** Người dùng tự bấm dừng: giữ phần đã nhận, không coi là lỗi. */
  isStopped?: boolean;
  properties?: ChatProperty[];
  /** Từng công cụ trợ lý đã dùng cho câu này, theo thứ tự chạy. */
  steps?: AssistantStep[];
  /** Việc đang chờ người dùng đồng ý. */
  proposal?: AssistantProposal;
  /** Tin mà câu hỏi đang nói tới. */
  subject?: { id: number; title: string };
}

const STORAGE_KEY = "real-estate-web-chat-history";

export function loadMessages(): AssistantMessage[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((message) => message && !message.pending && message.id !== "welcome")
      : [];
  } catch {
    return [];
  }
}

export function saveMessages(messages: AssistantMessage[]) {
  try {
    if (messages.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((message) => !message.pending).slice(-30)));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Trợ lý vẫn dùng được khi trình duyệt chặn lưu trữ.
  }
}

/** Bước nào báo kết quả thì cập nhật đúng bước đó, giữ nhãn lúc bắt đầu. */
export function withEvent(message: AssistantMessage, event: AgentEvent): AssistantMessage {
  if (event.type === "proposal") return { ...message, proposal: event.proposal };
  const steps = message.steps || [];
  const known = steps.find((step) => step.id === event.step.id);
  return {
    ...message,
    steps: known
      ? steps.map((step) => (step === known ? { ...step, ...event.step, label: event.step.label || step.label } : step))
      : [...steps, event.step],
  };
}

/** Máy chủ AI nhận ra tin qua cụm "Mã tin <số>". */
export function questionForServer({ content, subject }: Pick<AssistantMessage, "content" | "subject">) {
  return subject ? `Mã tin ${subject.id}: ${content}` : content;
}
