import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { MessageCircleQuestion, Search } from "lucide-react";
import { areaLabel, activeFilters, searchPath } from "../../entities/need/needParams";
import { parseNeed } from "../../entities/need/parseNeed";
import type { Catalog, ParsedNeed } from "../../entities/need/parseNeed";

const PLACEHOLDER = "Ví dụ: thuê căn hộ 2 phòng ngủ ở Quận 7 dưới 15 triệu";

function understood({ need }: ParsedNeed, catalog: Catalog) {
  const labels = activeFilters(new URLSearchParams(searchPath({ need, rest: "" }, "").split("?")[1]), catalog).map((filter) => filter.label);
  const area = areaLabel(need);
  if (area) labels.push(`diện tích ${area}`);
  if (need.legal) labels.push(need.legal);
  return labels.join(", ");
}

function marked(text: string, marks: ParsedNeed["marks"]) {
  const parts: ReactNode[] = [];
  let from = 0;
  marks.forEach(([start, end]) => {
    if (end <= from) return;
    const begin = Math.max(start, from);
    parts.push(text.slice(from, begin), <u key={begin}>{text.slice(begin, end)}</u>);
    from = end;
  });
  parts.push(text.slice(from));
  return parts;
}

/** Ô nói nhu cầu. Phần hệ thống hiểu được gạch chân, chạy ngay trên máy người dùng. */
export function NeedBox({ text, onText, catalog, onSearch, onAsk, size, submitted, ghost = "" }: {
  text: string;
  onText: (text: string) => void;
  catalog: Catalog;
  onSearch: (parsed: ParsedNeed, sentence: string) => void;
  onAsk: (sentence: string) => void;
  size: "hero" | "bar";
  /** Câu của kết quả đang hiện: tiêu chí đã nằm ở hàng chip nên không nhắc lại. */
  submitted?: string;
  /** Câu mẫu tự chạy khi ô còn trống. Chỉ để nhìn, không phải nội dung người dùng gõ. */
  ghost?: string;
}) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const parsed = useMemo(() => parseNeed(text, catalog), [text, catalog]);
  const sample = useMemo(() => (text ? undefined : parseNeed(ghost, catalog)), [text, ghost, catalog]);
  const summary = understood(parsed, catalog);
  const status = [
    summary && text !== submitted && `Đã hiểu: ${summary}.`,
    text.trim() && parsed.rest && (summary
      ? `Chưa lọc được “${parsed.rest}”. Trợ lý AI có thể tìm ý này trong mô tả tin.`
      : `Chưa nhận ra tiêu chí nào. Bấm “Tìm nhà” để tìm trong tiêu đề tin, hoặc hỏi trợ lý AI.`),
  ].filter(Boolean).join(" ");
  const [announced, setAnnounced] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(status), 500);
    return () => window.clearTimeout(timer);
  }, [status]);

  const search = () => onSearch(parsed, text);
  const searchButton = <button key="search" type="submit" className="button button-primary"><Search aria-hidden="true" /> Tìm nhà</button>;
  const askButton = (
    <button key="ask" type="button" className="button button-secondary" onClick={() => onAsk(text.trim())}>
      <MessageCircleQuestion aria-hidden="true" /> Hỏi trợ lý AI
    </button>
  );
  return (
    <form className={`need-box is-${size}${ghost && !text ? " is-ghost" : ""}`} role="search" onSubmit={(event) => { event.preventDefault(); search(); }}>
      <label className="sr-only" htmlFor={id}>Mô tả nhà bạn cần</label>
      <div className="need-field">
        <div className="need-marks" aria-hidden="true">{sample ? marked(ghost, sample.marks) : marked(text, parsed.marks)}{"\u200b"}</div>
        <textarea id={id} ref={input} rows={1} value={text} maxLength={1000} enterKeyHint="search"
          placeholder={PLACEHOLDER} aria-describedby={`${id}-status`} spellCheck={false}
          onChange={(event) => onText(event.target.value.normalize("NFC"))}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              search();
            }
          }} />
      </div>
      <div className="need-actions">{size === "hero" ? [askButton, searchButton] : [searchButton, askButton]}</div>
      <p className="need-status">{status || (size === "hero" && "Nói rõ khu vực, giá, số phòng thì kết quả càng sát.")}</p>
      <p className="sr-only" id={`${id}-status`} aria-live="polite">{announced}</p>
    </form>
  );
}
