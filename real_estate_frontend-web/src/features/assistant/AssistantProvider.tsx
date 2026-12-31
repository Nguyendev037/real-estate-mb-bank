import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AssistantContext } from "./context";
import type { AssistantAsk } from "./context";
import { AssistantPanel } from "./AssistantPanel";
import { AssistantRail } from "./AssistantStart";
import { useAssistantChat } from "./useAssistantChat";

const PREFERENCE = "real-estate-web-assistant-open";
const desktop = window.matchMedia("(min-width: 1024px)");
const wide = window.matchMedia("(min-width: 1536px)");

function subscribe(listener: () => void) {
  desktop.addEventListener("change", listener);
  wide.addEventListener("change", listener);
  return () => {
    desktop.removeEventListener("change", listener);
    wide.removeEventListener("change", listener);
  };
}

const screenSize = () => wide.matches ? "wide" : desktop.matches ? "desktop" : "mobile";

function readPreference() {
  try {
    const saved = localStorage.getItem(PREFERENCE);
    return saved === null ? undefined : saved === "true";
  } catch {
    return undefined;
  }
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const { pathname, key } = useLocation();
  const selling = /^\/seller(?:\/|$)/i.test(pathname);
  // Trang đăng nhập không cần trợ lý; trang quản trị có menu trái và trợ lý soát tin riêng.
  const without = /^\/(login|register|sso-callback|admin)(?:\/|$)/i.test(pathname);
  const size = useSyncExternalStore(subscribe, screenSize);
  const hasRail = size !== "mobile" && !selling && !without;
  const [preference, setPreference] = useState(readPreference);
  const [overlayPage, setOverlayPage] = useState<string>();
  const isOpen = hasRail ? preference ?? size === "wide" : overlayPage === key;
  const [draft, setDraft] = useState("");
  const [subject, setSubject] = useState<AssistantAsk["property"]>();
  const chat = useAssistantChat();
  const busy = chat.sending || chat.messages.some((message) => message.proposal?.status === "running");
  const chatRef = useRef(chat);
  const opener = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const focusRequested = useRef(false);
  useLayoutEffect(() => { chatRef.current = chat; });

  const toggle = useCallback((open: boolean) => {
    if (!hasRail) {
      setOverlayPage(open ? key : undefined);
      return;
    }
    setPreference(open);
    try {
      localStorage.setItem(PREFERENCE, String(open));
    } catch {
      // Vẫn dùng được trong phiên khi trình duyệt chặn lưu trữ.
    }
  }, [hasRail, key]);

  const ask = useCallback((request: AssistantAsk = {}) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && !active.closest(".assistant-panel")) opener.current = active;
    if (input.current) input.current.focus({ preventScroll: true });
    else focusRequested.current = true;
    toggle(true);
    if (request.property || request.question) setSubject(request.property);
    if (!request.question) return;
    if (request.send && !chatRef.current.sending) {
      setDraft("");
      void chatRef.current.send(request.question, request.property);
    } else {
      setDraft(request.question);
    }
  }, [toggle]);

  const close = useCallback(() => toggle(false), [toggle]);

  // Chờ nút trên dải hiện lại trước khi trả focus. Mở mặc định không đổi focus.
  useLayoutEffect(() => {
    if (isOpen && focusRequested.current) input.current?.focus({ preventScroll: true });
    if (!isOpen) {
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
      opener.current = null;
      if (overlayPage) setOverlayPage(undefined);
    }
    focusRequested.current = false;
  }, [isOpen, overlayPage]);

  useEffect(() => {
    const reset = () => {
      chatRef.current.clear();
      setDraft("");
      setSubject(undefined);
      setOverlayPage(undefined);
    };
    window.addEventListener("session-cleared", reset);
    return () => window.removeEventListener("session-cleared", reset);
  }, []);

  const api = useMemo(() => ({ isOpen, ask, close }), [isOpen, ask, close]);
  return (
    <AssistantContext value={api}>
      {children}
      {hasRail && <AssistantRail open={isOpen} busy={busy} ask={ask} />}
      {isOpen && (
        <AssistantPanel mode={size === "mobile" ? "sheet" : hasRail && size === "wide" ? "column" : "overlay"}
          selling={selling} busy={busy} close={close} chat={chat} draft={draft} setDraft={setDraft}
          input={input} subject={subject} setSubject={setSubject} />
      )}
    </AssistantContext>
  );
}
