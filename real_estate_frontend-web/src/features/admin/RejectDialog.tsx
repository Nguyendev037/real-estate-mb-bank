import { useState } from "react";
import { Dialog } from "../../components/ui/Dialog";
import { LoadingButton } from "../../components/ui/LoadingButton";

const MAX_REASON = 1000;
const quickReasons = [
  { label: "Ảnh chưa đủ", text: "Tin cần ít nhất 3 ảnh chụp thật của căn nhà. Bạn bổ sung ảnh giúp chúng tôi." },
  { label: "Mô tả sơ sài", text: "Mô tả còn ngắn. Bạn viết thêm về hiện trạng, nội thất, đường vào và tiện ích xung quanh." },
  { label: "Thiếu pháp lý", text: "Tin chưa ghi tình trạng pháp lý. Bạn cho biết nhà có sổ hồng, hợp đồng mua bán hay giấy tờ khác." },
  { label: "Địa chỉ chưa rõ", text: "Địa chỉ chưa đủ rõ để người xem tìm tới. Bạn ghi thêm số nhà hoặc tên đường." },
  { label: "Giá chưa hợp lý", text: "Giá ghi trong tin lệch nhiều so với các tin cùng loại. Bạn kiểm tra lại số 0 và đơn vị giá." },
];

export function RejectDialog({ open, title, initial, onClose, onReject }: {
  open: boolean;
  title: string;
  initial: string[];
  onClose: () => void;
  onReject: (reason: string) => Promise<void>;
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Từ chối tin">
      <RejectForm title={title} initial={initial} onClose={onClose} onReject={onReject} />
    </Dialog>
  );
}

function RejectForm({ title, initial, onClose, onReject }: { title: string; initial: string[]; onClose: () => void; onReject: (reason: string) => Promise<void> }) {
  const [reason, setReason] = useState(initial.join("\n"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form className="reject-form" onSubmit={async (event) => {
      event.preventDefault();
      if (!reason.trim()) { setError("Hãy cho người đăng biết cần sửa gì."); return; }
      setBusy(true);
      setError("");
      try { await onReject(reason.trim()); } catch (failure) { setError(failure instanceof Error ? failure.message : "Chưa gửi được."); setBusy(false); }
    }}>
      <p>Người đăng sẽ nhận email kèm lý do này và có thể sửa tin <b>{title}</b> rồi gửi lại.</p>
      <div className="chip-row">
        {quickReasons.map(({ label, text }) => (
          <button key={label} type="button" className={`chip${reason.includes(text) ? " is-on" : ""}`} aria-pressed={reason.includes(text)}
            onClick={() => setReason((current) => current.includes(text) ? current.replace(text, "").replace(/\n{2,}/g, "\n").trim() : `${current}\n${text}`.trim())}>{label}</button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="reject-reason">Lý do gửi người đăng</label>
        <textarea id="reject-reason" rows={6} maxLength={MAX_REASON} value={reason} aria-invalid={error ? true : undefined} aria-describedby={error ? "reject-error" : undefined} onChange={(event) => setReason(event.target.value)} />
        {error && <p id="reject-error" className="field-error" role="alert">{error}</p>}
      </div>
      <footer className="reject-actions">
        <button type="button" className="button button-secondary" disabled={busy} onClick={onClose}>Hủy</button>
        <LoadingButton type="submit" className="button button-danger-solid" loading={busy} loadingLabel="Đang gửi…">Từ chối và gửi email</LoadingButton>
      </footer>
    </form>
  );
}
