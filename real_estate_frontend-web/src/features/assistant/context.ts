import { createContext, useContext } from "react";

export interface AssistantAsk {
  question?: string;
  property?: { id: number; title: string };
  /** Mặc định chỉ điền sẵn câu hỏi, người dùng tự bấm gửi. */
  send?: boolean;
}

export interface AssistantApi {
  isOpen: boolean;
  ask: (request?: AssistantAsk) => void;
  close: () => void;
}

export const AssistantContext = createContext<AssistantApi>({ isOpen: false, ask: () => {}, close: () => {} });

export const useAssistant = () => useContext(AssistantContext);
