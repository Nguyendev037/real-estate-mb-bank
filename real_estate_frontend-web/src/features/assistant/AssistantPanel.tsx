import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { ArrowUp, ArrowUpRight, CircleAlert, Columns2, PanelLeftClose, RotateCcw, Square, Trash2, X } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { activeFilters, searchPath } from "../../entities/need/needParams";
import { parseNeed } from "../../entities/need/parseNeed";
import { useCatalog } from "../../entities/need/useCatalog";
import { useCompare } from "../compare/compareStore";
import { formatArea, formatMoney } from "../../utils/format";
import type { AssistantAsk } from "./context";
import type { AssistantMessage } from "./messages";
import type { useAssistantChat } from "./useAssistantChat";

import { ConfirmDialog } from "../../components/ui/Dialog";
import { HouseArt } from "../../components/house/HouseArt";
import { AssistantHouse, AssistantStart } from "./AssistantStart";
import { Proposal, Steps } from "./AssistantActivity";

const MAX_LENGTH = 1000;

export function AssistantPanel({ mode, selling, busy, close, chat, draft, setDraft, input, subject, setSubject }: {
  mode: "column" | "overlay" | "sheet";
  selling: boolean;
  busy: boolean;
  close: () => void;
  chat: ReturnType<typeof useAssistantChat>;
  draft: string;
  setDraft: (draft: string) => void;
  input: RefObject<HTMLTextAreaElement | null>;
  subject?: AssistantAsk["property"];
  setSubject: (subject: AssistantAsk["property"]) => void;
}) {
  const { messages, sending } = chat;
  const [clearing, setClearing] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const last = messages.at(-1);
  const action = messages.some((message) => message.proposal?.status === "running");
  const status = action ? "Đang thực hiện…" : sending ? "Đang trả lời…" : "Sẵn sàng hỗ trợ";
  const CloseIcon = mode === "sheet" ? X : PanelLeftClose;

  useLayoutEffect(() => {
    const element = sheet.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, [mode]);

  useEffect(() => {
    if (mode === "sheet") return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing && !document.querySelector("dialog[open]")) close();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [close, mode]);

  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    if (!last || (last.pending && !last.steps?.length && !last.content)) follow.current = true;
    if (last && follow.current) element.scrollTop = element.scrollHeight;
  }, [last, mode]);

  function submit() {
    if (sending || !draft.trim()) return;
    void chat.send(draft, subject);
    setDraft("");
    input.current?.focus();
  }

  const content = (
    <>
      <header className="assistant-header">
        <AssistantHouse busy={busy} />
        <div>
          <h2 id="assistant-title">Trợ lý AI</h2>
          <p>{status}</p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="icon-button" onClick={() => setClearing(true)} disabled={action}
            aria-label="Xóa cuộc trò chuyện" title="Xóa cuộc trò chuyện"><Trash2 aria-hidden="true" /></button>
        )}
        <button type="button" className="icon-button" onClick={close} aria-label="Đóng trợ lý AI" title="Thu gọn">
          <CloseIcon aria-hidden="true" />
        </button>
      </header>
      <div className="assistant-messages" ref={list} tabIndex={0} role="region" aria-label="Nội dung trò chuyện"
        onScroll={({ currentTarget: el }) => { follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64; }}>
        {!messages.length && (
          <AssistantStart subject={subject} selling={selling} fill={(question, keepSubject) => {
            if (!keepSubject) setSubject(undefined);
            setDraft(question);
            input.current?.focus();
          }} />
        )}
        {messages.map((message) => (
          <Message key={message.id} message={message} onOpen={() => { if (mode !== "column") close(); }}
            decide={(approve) => void chat.decide(message.id, approve)}
            onRetry={() => {
              const failed = chat.takeFailed(message.id);
              if (failed) {
                setDraft(failed.content);
                setSubject(failed.subject);
              }
              input.current?.focus();
            }} />
        ))}
      </div>
      <p className="sr-only" role="status">
        {sending ? last?.steps?.find((step) => step.status === "running")?.label || status
          : last?.role === "assistant" && !last.isError ? last.content : ""}
      </p>
      <form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        {subject && (
          <p className="assistant-subject">
            <span>Đang hỏi về <strong>{subject.title}</strong></span>
            <button type="button" className="icon-button" onClick={() => { setSubject(undefined); input.current?.focus(); }}
              aria-label="Không hỏi về tin này nữa"><X aria-hidden="true" /></button>
          </p>
        )}
        <div className="assistant-input">
          <label className="sr-only" htmlFor="assistant-question">Câu hỏi cho trợ lý AI</label>
          <textarea id="assistant-question" ref={input} rows={2} value={draft} maxLength={MAX_LENGTH}
            placeholder={subject ? "Hỏi về tin này…" : "Nhập câu hỏi của bạn…"}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit();
              }
            }} />
          {sending
            ? <button type="button" onClick={() => { chat.stop(); input.current?.focus(); }} aria-label="Dừng trả lời"><Square aria-hidden="true" /></button>
            : <button type="submit" disabled={!draft.trim()} aria-label="Gửi câu hỏi"><ArrowUp aria-hidden="true" /></button>}
        </div>
        <small>AI có thể nhầm. Hãy kiểm tra lại tin gốc.</small>
      </form>
      <ConfirmDialog open={clearing} title="Xóa cuộc trò chuyện?" confirmLabel="Xóa" onClose={() => setClearing(false)}
        onConfirm={() => {
          setClearing(false);
          chat.clear();
          input.current?.focus();
        }}>
        <p>Bạn sẽ mất tất cả câu hỏi và câu trả lời trong cuộc trò chuyện này.</p>
      </ConfirmDialog>
    </>
  );

  if (mode === "sheet") {
    return (
      <dialog ref={sheet} className="assistant-panel is-sheet" aria-labelledby="assistant-title"
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
        {content}
      </dialog>
    );
  }
  return (
    <section className={`assistant-panel is-${mode}`} role={mode === "column" ? "complementary" : "dialog"}
      aria-labelledby="assistant-title">
      {content}
    </section>
  );
}

/** Máy chủ ghi "Property ID 12". Đổi thành "Mã tin 12" và nối tới tin nếu tin đó có trong câu trả lời. */
function withListingLinks({ content, properties = [] }: AssistantMessage, onOpen: () => void) {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const match of content.matchAll(/\b(?:property\s*id|mã tin)\s*[:#]?\s*(\d+)/giu)) {
    const known = properties.some((property) => property.property_id === match[1]);
    parts.push(content.slice(from, match.index), known
      ? <Link key={match.index} onClick={onOpen} className="text-link" to={`/properties/${match[1]}`}>Mã tin {match[1]}</Link>
      : `Mã tin ${match[1]}`);
    from = match.index + match[0].length;
  }
  return [...parts, content.slice(from)];
}

function Waiting() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <>
      <span className="assistant-typing" aria-hidden="true"><i /><i /><i /></span>
      {slow && <p className="assistant-note" role="status">Câu trả lời lâu hơn bình thường. Bạn có thể chờ hoặc bấm dừng.</p>}
    </>
  );
}

/** Câu hỏi có tiêu chí lọc được thì mở thẳng trang tìm kiếm với đúng tiêu chí đó. */
function SearchLink({ question, onOpen }: { question: string; onOpen: () => void }) {
  const { catalog } = useCatalog();
  const path = searchPath({ need: parseNeed(question, catalog).need, rest: "" }, question);
  const filters = activeFilters(new URLSearchParams(path.split("?")[1]), catalog);
  if (!filters.length) return null;
  return <Link className="text-link" to={path} onClick={onOpen}>Xem trong trang tìm kiếm</Link>;
}


function Message({ message, onOpen, onRetry, decide }: {
  message: AssistantMessage;
  onOpen: () => void;
  onRetry: () => void;
  decide: (approve: boolean) => void;
}) {
  const compare = useCompare();
  if (message.role === "user") {
    return (
      <div className="assistant-message is-user">
        {message.subject && <small>Về tin #{message.subject.id}</small>}
        <p>{message.content}</p>
        {!message.subject && <SearchLink question={message.content} onOpen={onOpen} />}
      </div>
    );
  }
  const found = message.properties || [];
  return (
    <div className="assistant-message">
      <span className="sr-only">Trợ lý AI trả lời:</span>
      {!!message.steps?.length && (
        <Steps steps={message.steps} interrupted={!!(message.isStopped || message.isError)} onOpen={onOpen} />
      )}
      {message.isError
        ? <p className="assistant-error" role="alert"><CircleAlert aria-hidden="true" />{message.content}</p>
        : message.content ? <p>{withListingLinks(message, onOpen)}</p>
          : message.pending && !message.steps?.length && !message.proposal && <Waiting />}
      {message.isStopped && <p className="assistant-note">Đã dừng.</p>}
      {(message.isError || message.isStopped) && <button type="button" className="text-link" onClick={onRetry}><RotateCcw aria-hidden="true" /> Sửa và hỏi lại</button>}
      {message.proposal && <Proposal proposal={message.proposal} onOpen={onOpen} decide={decide} />}
      {found.length > 0 && (
        <ol className="assistant-results" aria-label="Tin được nhắc tới">
          {found.map((property) => (
            <li key={property.property_id}>
              <Link to={`/properties/${property.property_id}`} onClick={onOpen}>
                <HouseArt shape={{ id: Number(property.property_id), categoryName: property.type, area: Number(property.area_m2) || undefined }} />
                <div>
                  <strong>{property.title || `Tin #${property.property_id}`}</strong>
                  <span>{[formatMoney(Number(property.price_vnd) || undefined), formatArea(Number(property.area_m2) || undefined), property.district].filter(Boolean).join(" · ")}</span>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      )}
      {found.length > 1 && (
        <Link className="button button-secondary button-small full" to={compare.hrefFor(found.map((property) => Number(property.property_id)))} onClick={onOpen}>
          <Columns2 aria-hidden="true" />So sánh các tin này
        </Link>
      )}
    </div>
  );
}
