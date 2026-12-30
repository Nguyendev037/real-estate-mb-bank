import type { ChatHistoryItem, ChatProperty } from "../../services/api/chat/chatApi";

export interface AssistantMessage extends ChatHistoryItem {
  id: string;
  isError?: boolean;
  pending?: boolean;
  /** Người dùng tự bấm dừng: giữ phần đã nhận, không coi là lỗi. */
  isStopped?: boolean;
  properties?: ChatProperty[];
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

/** Máy chủ AI nhận ra tin qua cụm "Mã tin <số>". */
export function questionForServer({ content, subject }: Pick<AssistantMessage, "content" | "subject">) {
  return subject ? `Mã tin ${subject.id}: ${content}` : content;
}
