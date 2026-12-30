import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUp, CircleAlert, RotateCcw, Square, Trash2, X } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { activeFilters, searchPath } from "../../entities/need/needParams";
import { parseNeed } from "../../entities/need/parseNeed";
import { useCatalog } from "../../entities/need/useCatalog";
import { useCompare } from "../compare/compareStore";
import { formatArea, formatMoney } from "../../utils/format";
import type { AssistantAsk } from "./context";
import type { AssistantMessage } from "./messages";
import type { useAssistantChat } from "./useAssistantChat";

const MAX_LENGTH = 1000;
const SEARCH_PROMPTS = [
  "Căn hộ 2 phòng ngủ ở Quận 7 dưới 5 tỷ",
  "Nhà cho thuê ở Gò Vấp dưới 20 triệu",
  "Nhà có sổ hồng ở Bình Thạnh",
];
const LISTING_PROMPTS = [
  "Tóm tắt tin này giúp tôi.",
  "Giấy tờ pháp lý ghi trên tin là gì?",
  "Khi đi xem nhà, tôi nên hỏi chủ tin những gì?",
];

export function AssistantPanel({ open, close, chat, draft, setDraft, subject, clearSubject }: {
  open: boolean;
  close: () => void;
  chat: ReturnType<typeof useAssistantChat>;
  draft: string;
  setDraft: (draft: string) => void;
  subject?: AssistantAsk["property"];
  clearSubject: () => void;
}) {
  const { messages, sending } = chat;
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const lastMessage = messages.at(-1);
  // Đọc một lần khi xong, không đọc lại từng đoạn chữ đang chạy ra.
  const spoken = sending ? "Trợ lý AI đang trả lời" : lastMessage?.role === "assistant" && !lastMessage.isError ? `Trợ lý AI: ${lastMessage.content}` : "";

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) close();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, close]);

  useEffect(() => {
    const element = list.current;
    if (!element || !open) return;
    // Không kéo người dùng xuống khi họ đang đọc lại phần trên.
    const nearEnd = element.scrollHeight - element.scrollTop - element.clientHeight < 160;
    if (nearEnd || lastMessage?.pending && !lastMessage.content) element.scrollTop = element.scrollHeight;
  }, [open, lastMessage]);

  function submit(question = draft) {
    if (sending || !question.trim()) return;
    void chat.send(question, subject);
    setDraft("");
    input.current?.focus();
  }

  return (
    <section className="assistant" hidden={!open} role="dialog" aria-modal="false" aria-labelledby="assistant-title">
      <header className="assistant-header">
        <div>
          <h2 id="assistant-title">Trợ lý AI</h2>
          <p>Trả lời tự động từ tin đang hiển thị</p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="icon-button" onClick={() => { chat.clear(); input.current?.focus(); }}
            aria-label="Xóa cuộc trò chuyện" title="Xóa cuộc trò chuyện"><Trash2 aria-hidden="true" /></button>
        )}
        <button type="button" className="icon-button" onClick={close} aria-label="Đóng trợ lý AI"><X aria-hidden="true" /></button>
      </header>

      <div className="assistant-messages" ref={list} tabIndex={0} role="region" aria-label="Nội dung trò chuyện">
        {messages.length === 0 && (
          <div className="assistant-intro">
            <p>{subject ? "Hỏi về tin bạn đang xem, hoặc mô tả nơi khác bạn cần." : "Mô tả nơi bạn cần: khu vực, ngân sách, số phòng ngủ. Tôi tìm trong các tin đã được duyệt."}</p>
            <ul>
              {(subject ? LISTING_PROMPTS : SEARCH_PROMPTS).map((prompt) => (
                <li key={prompt}><button type="button" onClick={() => submit(prompt)}>{prompt}</button></li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((message) => (
          <Message key={message.id} message={message} onOpen={close}
            onRetry={() => { const failed = chat.takeFailed(message.id); if (failed) setDraft(failed.content); input.current?.focus(); }} />
        ))}
      </div>

      <p className="sr-only" role="status">{open ? spoken : ""}</p>
      <form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        {subject && (
          <p className="assistant-subject">
            <span>Đang hỏi về <strong>{subject.title}</strong></span>
            <button type="button" className="icon-button" onClick={() => { clearSubject(); input.current?.focus(); }}
              aria-label="Không hỏi về tin này nữa"><X aria-hidden="true" /></button>
          </p>
        )}
        <div className="assistant-input">
          <label className="sr-only" htmlFor="assistant-question">Câu hỏi cho trợ lý AI</label>
          <textarea id="assistant-question" ref={input} rows={1} value={draft} maxLength={MAX_LENGTH}
            placeholder={subject ? "Hỏi về tin này…" : "Ví dụ: nhà 3 phòng ngủ ở Thủ Đức…"}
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
        <small>AI có thể trả lời sai. Hãy mở tin gốc và xác minh trước khi giao dịch.</small>
      </form>
    </section>
  );
}

/** Máy chủ ghi "Property ID 12". Đổi thành "Mã tin 12" và nối tới tin nếu tin đó có trong câu trả lời. */
function withListingLinks({ content, properties = [] }: AssistantMessage) {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const match of content.matchAll(/\b(?:property\s*id|mã tin)\s*[:#]?\s*(\d+)/giu)) {
    const known = properties.some((property) => property.property_id === match[1]);
    parts.push(content.slice(from, match.index), known
      ? <Link key={match.index} className="text-link" to={`/properties/${match[1]}`}>Mã tin {match[1]}</Link>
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

function Message({ message, onOpen, onRetry }: { message: AssistantMessage; onOpen: () => void; onRetry: () => void }) {
  const compare = useCompare();
  const isPhone = () => window.matchMedia("(max-width: 767px)").matches;
  if (message.role === "user") {
    return (
      <div className="assistant-message is-user">
        {message.subject && <small>Về tin #{message.subject.id}</small>}
        <p>{message.content}</p>
        {!message.subject && <SearchLink question={message.content} onOpen={() => { if (isPhone()) onOpen(); }} />}
      </div>
    );
  }
  const found = message.properties || [];
  return (
    <div className={`assistant-message${message.isError ? " is-error" : ""}`} role={message.isError ? "alert" : undefined}>
      <span className="sr-only">Trợ lý AI trả lời:</span>
      {message.isError && <CircleAlert aria-hidden="true" />}
      {message.content ? <p>{withListingLinks(message)}</p> : message.pending && <Waiting />}
      {message.isStopped && <p className="assistant-note">Đã dừng.</p>}
      {(message.isError || message.isStopped) && <button type="button" className="text-link" onClick={onRetry}><RotateCcw aria-hidden="true" /> Sửa và hỏi lại</button>}
      {found.length > 0 && (
        <>
          <ol className="assistant-results" aria-label="Tin được nhắc tới">
            {found.map((property) => (
              <li key={property.property_id}>
                <Link to={`/properties/${property.property_id}`} onClick={() => { if (isPhone()) onOpen(); }}>
                  <strong>{property.title || `Tin #${property.property_id}`}</strong>
                  <span>{[formatMoney(Number(property.price_vnd) || undefined), formatArea(Number(property.area_m2) || undefined), property.district].filter(Boolean).join(" · ")}</span>
                </Link>
              </li>
            ))}
          </ol>
          {found.length > 1 && (
            <Link className="text-link" to={compare.hrefFor(found.map((property) => Number(property.property_id)))}
              onClick={() => { if (isPhone()) onOpen(); }}>So sánh các tin này</Link>
          )}
        </>
      )}
    </div>
  );
}
