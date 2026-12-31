import { useEffect, useRef, useState } from "react";
import { chatApi } from "../../services/api/chat/chatApi";
import { runAction } from "./actions";
import { loadMessages, questionForServer, saveMessages, withEvent } from "./messages";
import type { AssistantMessage } from "./messages";

export function useAssistantChat() {
  const [messages, setMessages] = useState<AssistantMessage[]>(loadMessages);
  const [sending, setSending] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => saveMessages(messages), [messages]);
  useEffect(() => () => request.current?.abort(), []);

  const patch = (id: string, change: (message: AssistantMessage) => AssistantMessage) =>
    setMessages((current) => current.map((message) => (message.id === id ? change(message) : message)));

  function cancel() {
    request.current?.abort();
    request.current = null;
    setSending(false);
  }

  function clear() {
    cancel();
    setMessages([]);
  }

  function stop() {
    cancel();
    setMessages((current) => current.map((message) => message.pending
      ? { ...message, pending: false, isStopped: true }
      : message));
  }

  async function send(text: string, subject?: AssistantMessage["subject"]) {
    const content = text.trim();
    if (!content || request.current) return false;

    const stamp = `${Date.now()}`;
    const answerId = `assistant-${stamp}`;
    const history = messages.filter((message) => !message.isError && message.content).map((message) => ({
      role: message.role,
      content: questionForServer(message),
      property_ids: message.properties?.map((property) => property.property_id),
    }));
    setSending(true);
    setMessages((current) => [
      ...current,
      { id: `user-${stamp}`, role: "user", content, subject },
      { id: answerId, role: "assistant", content: "", pending: true },
    ]);

    const controller = new AbortController();
    request.current = controller;
    try {
      const properties = await chatApi.streamAnswer(questionForServer({ content, subject }), history, (chunk) => {
        if (!controller.signal.aborted) patch(answerId, (message) => ({ ...message, content: message.content + chunk }));
      }, controller.signal, (event) => {
        if (!controller.signal.aborted) patch(answerId, (message) => withEvent(message, event));
      });
      if (!controller.signal.aborted) patch(answerId, (message) => ({ ...message, properties, pending: false }));
    } catch (error) {
      if (!controller.signal.aborted) {
        patch(answerId, (message) => ({
          ...message,
          isError: true,
          pending: false,
          content: error instanceof Error ? error.message : "Chưa kết nối được trợ lý AI. Hãy thử lại sau.",
        }));
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setSending(false);
      }
    }
    return true;
  }

  /** Người dùng đồng ý hoặc từ chối việc trợ lý đề nghị. Mỗi đề nghị chỉ chạy một lần. */
  async function decide(messageId: string, approve: boolean) {
    const proposal = messages.find((message) => message.id === messageId)?.proposal;
    if (!proposal || !["waiting", "failed"].includes(proposal.status)) return;
    const update = (change: Partial<typeof proposal>) => patch(messageId, (message) => (message.proposal ? { ...message, proposal: { ...message.proposal, ...change } } : message));
    if (!approve) return update({ status: "cancelled", result: "Đã bỏ qua." });
    update({ status: "running", result: undefined });
    try {
      update({ status: "done", result: await runAction(proposal) });
    } catch (error) {
      update({ status: "failed", result: error instanceof Error ? error.message : "Chưa làm được. Hãy thử lại." });
    }
  }

  /** Bỏ câu trả lời lỗi cùng câu hỏi của nó để gửi lại. */
  function takeFailed(answerId: string) {
    const index = messages.findIndex((message) => message.id === answerId);
    const question = messages[index - 1];
    if (index < 1 || question.role !== "user") return undefined;
    setMessages((current) => current.filter((message) => message.id !== answerId && message.id !== question.id));
    return question;
  }

  return { messages, sending, send, stop, clear, takeFailed, decide };
}
