import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AssistantContext } from "./context";
import type { AssistantAsk } from "./context";
import { AssistantPanel } from "./AssistantPanel";
import { useAssistantChat } from "./useAssistantChat";

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [subject, setSubject] = useState<AssistantAsk["property"]>();
  const chat = useAssistantChat();
  const chatRef = useRef(chat);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => { chatRef.current = chat; });

  const ask = useCallback((request: AssistantAsk = {}) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && !active.closest(".assistant")) opener.current = active;
    setOpen(true);
    if (request.property) setSubject(request.property);
    else if (request.question) setSubject(undefined);
    if (!request.question) return;
    if (request.send && !chatRef.current.sending) {
      setDraft("");
      void chatRef.current.send(request.question, request.property);
    } else {
      setDraft(request.question);
    }
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (opener.current?.isConnected) opener.current.focus();
    opener.current = null;
  }, []);

  useEffect(() => {
    const reset = () => {
      chatRef.current.clear();
      setDraft("");
      setSubject(undefined);
      setOpen(false);
    };
    window.addEventListener("session-cleared", reset);
    return () => window.removeEventListener("session-cleared", reset);
  }, []);

  const api = useMemo(() => ({ isOpen, ask, close }), [isOpen, ask, close]);
  return (
    <AssistantContext value={api}>
      {children}
      <AssistantPanel open={isOpen} close={close} chat={chat} draft={draft} setDraft={setDraft}
        subject={subject} clearSubject={() => setSubject(undefined)} />
    </AssistantContext>
  );
}
