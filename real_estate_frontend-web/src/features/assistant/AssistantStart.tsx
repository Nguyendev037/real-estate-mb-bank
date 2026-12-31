import { ArrowUpRight, CalendarDays, Calculator, ClipboardPenLine, Columns2, FileCheck2, HousePlus, PanelLeftOpen, Search } from "lucide-react";
import type { AssistantAsk } from "./context";

const buyer = [
  { icon: Search, label: "Tìm nhà", title: "Tìm nhà theo ngân sách", question: "Tìm căn hộ 2 phòng ngủ ở Quận 7 dưới 5 tỷ" },
  { icon: Columns2, label: "So sánh", title: "So sánh các tin", question: "So sánh giá, diện tích và pháp lý của các tin vừa tìm" },
  { icon: Calculator, label: "Tính tiền", title: "Tính tiền vay mỗi tháng", question: "Tính tiền trả mỗi tháng nếu vay 1 tỷ trong 20 năm với lãi suất 8% một năm" },
  { icon: CalendarDays, label: "Đặt lịch", title: "Đặt lịch xem nhà", question: "Tôi muốn đặt lịch xem nhà vào sáng mai" },
];
const seller = [
  { icon: HousePlus, title: "Soạn tin bán hoặc cho thuê", question: "Giúp tôi soạn bản nháp đăng tin cho căn nhà của tôi" },
  { icon: FileCheck2, title: "Kiểm tra nội dung tin", question: "Tôi cần bổ sung gì để tin đăng rõ ràng hơn?" },
];
const listing = [
  { icon: ClipboardPenLine, title: "Tóm tắt tin này", question: "Tóm tắt giá, diện tích và vị trí của tin này" },
  { icon: FileCheck2, title: "Xem thông tin pháp lý", question: "Tin này ghi những giấy tờ pháp lý nào?" },
  { icon: CalendarDays, title: "Đặt lịch xem nhà", question: "Tôi muốn đặt lịch xem căn này vào sáng mai" },
];

export function AssistantHouse({ busy }: { busy: boolean }) {
  return (
    <svg className="assistant-house" data-lit={busy} viewBox="0 0 56 52" aria-hidden="true">
      <path fill="var(--c-brand-ink)" d="M35 5h7v16h-7z" />
      <path fill="var(--c-brand-soft)" d="M7 23 27 7l20 16v24H7z" />
      <path fill="var(--c-brand-line)" d="M7 23 27 7l20 16v24h-6V25L27 14 7 29z" />
      <path fill="var(--c-brand)" d="M1 22 27 2l26 20-4 4L27 9 5 26z" />
      <circle cx="27" cy="19" r="3.5" className="assistant-lamp" />
      <path className="assistant-lamp" d="M12 29h10v10H12zm17 0h9v10h-9z" />
      <path stroke="var(--c-brand-soft)" d="M17 29v10m-5-5h10m11.5-5v10M29 34h9" />
      <path fill="var(--c-ok)" d="M38 47a6 6 0 0 1 6-7 5 5 0 1 1 9 7z" />
      <path stroke="var(--c-brand-ink)" strokeWidth="2" d="M3 48h51" />
    </svg>
  );
}

export function AssistantRail({ open, busy, ask }: { open: boolean; busy: boolean; ask: (request?: AssistantAsk) => void }) {
  return (
    <aside className="assistant-rail" hidden={open} aria-label="Trợ lý AI">
      <button className="assistant-launch" type="button" onClick={() => ask()} aria-label="Mở trợ lý AI" title="Mở trợ lý AI">
        <AssistantHouse busy={busy} />
        <span>Trợ lý AI</span>
        <PanelLeftOpen aria-hidden="true" />
      </button>
      {buyer.map(({ icon: Icon, label, question, title }) => (
        <button key={label} type="button" onClick={() => ask({ question })} title={title}>
          <Icon aria-hidden="true" />{label}
        </button>
      ))}
    </aside>
  );
}

export function AssistantStart({ subject, fill, selling }: {
  subject?: AssistantAsk["property"];
  fill: (question: string, keepSubject: boolean) => void;
  selling: boolean;
}) {
  const groups = [
    { title: "Tôi muốn tìm nhà", items: buyer },
    { title: "Tôi muốn đăng tin", items: seller },
  ];
  if (selling) groups.reverse();
  if (subject) groups.unshift({ title: "Về tin đang xem", items: listing });
  return (
    <div className="assistant-start">
      <h3>Chào bạn!</h3>
      <p>{subject ? subject.title : "Hôm nay bạn cần mình giúp gì?"}</p>
      {groups.map(({ title, items }) => (
        <section key={title}>
          <h4>{title}</h4>
          {items.map(({ icon: Icon, title: action, question }) => (
            <button key={action} type="button" onClick={() => fill(question, items === listing)}>
              <Icon aria-hidden="true" />{action}<ArrowUpRight aria-hidden="true" />
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
