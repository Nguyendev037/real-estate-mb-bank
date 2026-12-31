import { useState } from "react";
import type { FormEvent } from "react";
import { SearchX } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Avatar } from "../../components/ui/Avatar";
import { Dialog } from "../../components/ui/Dialog";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { State } from "../../components/ui/State";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { toast } from "../../components/ui/toast";
import { DataTable } from "../../features/admin/DataTable";
import { FormDialog } from "../../features/admin/FormDialog";
import { shiftDays, shortDay } from "../../features/admin/week";
import { useWorkspace } from "../../features/admin/workspace";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { ShiftPreview, ShiftRange, StaffMember } from "../../services/api/admin/adminApi";

const weekdays = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

export function AdminStaffScreen() {
  const [search, setSearch] = useSearchParams();
  const week = search.get("week") ?? undefined, q = search.get("q") ?? "", enabled = search.get("enabled") ?? "";
  const { refresh } = useWorkspace();
  const { data, error, loading, reload } = useLoad(`staff?${search}`, () => adminApi.staff({ week, q, enabled }));
  const [editing, setEditing] = useState<StaffMember>();
  const [planning, setPlanning] = useState<StaffMember>();
  const apply = (changes: Record<string, string>) => {
    const next = new URLSearchParams(search);
    for (const [name, value] of Object.entries(changes)) if (value) next.set(name, value); else next.delete(name);
    setSearch(next);
  };
  return (
    <section className="admin-page">
      <PageHeader title="Nhân viên" description={week ? `Số ca tính cho tuần bắt đầu ${shortDay(week)}.` : "Người duyệt tin và số ca trực tuần này."}
        action={<Link className="button button-secondary" to={week ? `/admin/schedule?week=${week}` : "/admin/schedule"}>Xem lịch trực</Link>} />
      <form className="admin-toolbar" onSubmit={(event) => { event.preventDefault(); apply({ q: String(new FormData(event.currentTarget).get("q")).trim() }); }}>
        <input type="search" name="q" key={q} defaultValue={q} placeholder="Tìm theo tên hoặc email" aria-label="Tìm theo tên hoặc email" />
        <select aria-label="Trạng thái nhận việc" value={enabled} onChange={(event) => apply({ enabled: event.target.value })}>
          <option value="">Mọi trạng thái</option><option value="true">Đang nhận việc</option><option value="false">Tạm nghỉ</option>
        </select>
      </form>
      <DataTable label="Danh sách nhân viên" rows={data} loading={loading} error={error} onRetry={reload}
        empty={<State icon={<SearchX />} title="Không có nhân viên nào" text="Tạo tài khoản với vai trò nhân viên để người đó xuất hiện ở đây." action={<Link className="button button-primary" to="/admin/users">Mở Tài khoản</Link>} />}
        columns={[
          { head: "Nhân viên", cell: (person) => <div className="cell-person"><Avatar name={person.name} size={36} /><span><b className="cell-main">{person.name}</b><small className="cell-sub">{person.username}</small></span></div> },
          { head: "Email nhận tin", cell: (person) => person.email || <span className="cell-sub">Chưa có</span> },
          { head: "Ca trực", className: "is-tight", cell: (person) => `${person.shifts} ca` },
          { head: "Nhận việc", className: "is-tight", cell: (person) => <StatusBadge tone={person.enabled && person.active ? "ok" : "neutral"}>{!person.active ? "Tài khoản đã khóa" : person.enabled ? "Đang nhận việc" : "Tạm nghỉ"}</StatusBadge> },
          { head: <span className="sr-only">Thao tác</span>, className: "is-actions", cell: (person) => (
            <div className="row-actions">
              <button type="button" className="button button-secondary button-small" onClick={() => setPlanning(person)}>Xếp ca</button>
              <button type="button" className="button button-quiet button-small" onClick={() => setEditing(person)}>Sửa</button>
            </div>
          ) },
        ]} />
      <FormDialog open={Boolean(editing)} onClose={() => setEditing(undefined)} title={`Nhận việc: ${editing?.name ?? ""}`} values={{ email: editing?.email, enabled: String(editing?.enabled) }}
        fields={[
          { name: "email", label: "Email nhận tin mới", type: "email", required: true, wide: true },
          { name: "enabled", label: "Trạng thái", type: "select", required: true, wide: true, options: [{ value: "true", label: "Đang nhận việc" }, { value: "false", label: "Tạm nghỉ" }], hint: "Tạm nghỉ thì không nhận tin mới, lịch trực vẫn giữ." },
        ]}
        onSubmit={async (form) => {
          if (!editing) return;
          await adminApi.saveStaffProfile(editing.id, { email: String(form.get("email")).trim(), enabled: form.get("enabled") === "true", version: editing.version });
          toast("Đã lưu.");
          reload();
        }} />
      <Dialog open={Boolean(planning)} onClose={() => setPlanning(undefined)} title={`Xếp ca: ${planning?.name ?? ""}`}>
        {planning && <ShiftPlanner person={planning} start={week && week > today() ? week : today()} onClose={() => setPlanning(undefined)} onDone={(message) => { setPlanning(undefined); toast(message); reload(); refresh(); }} />}
      </Dialog>
    </section>
  );
}

/** Hai bước: chọn khoảng ngày, xem trước số ca sẽ đổi rồi mới lưu. */
function ShiftPlanner({ person, start, onClose, onDone }: { person: StaffMember; start: string; onClose: () => void; onDone: (message: string) => void }) {
  const [preview, setPreview] = useState<ShiftPreview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await work(); } catch (failure) { setError(failure instanceof Error ? failure.message : "Chưa lưu được lịch."); } finally { setBusy(false); }
  };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview) { void run(async () => onDone((await adminApi.assignShifts(person.id, preview)).message)); return; }
    const form = new FormData(event.currentTarget);
    const range: ShiftRange = { from: String(form.get("from")), to: String(form.get("to")), days: form.getAll("days").map(Number), shifts: form.getAll("shifts").map(Number), remove: form.get("remove") === "true" };
    if (!range.days.length || !range.shifts.length) { setError("Chọn ít nhất một thứ và một ca."); return; }
    void run(async () => setPreview(await adminApi.previewShifts(person.id, range)));
  }
  const changed = preview?.slots.filter((slot) => slot.exists === preview.remove).length ?? 0;
  return (
    <form className="admin-form" onSubmit={submit} onChange={() => setPreview(undefined)}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="field"><label htmlFor="shift-from">Từ ngày</label><input id="shift-from" name="from" type="date" required min={today()} defaultValue={start} /></div>
      <div className="field"><label htmlFor="shift-to">Đến ngày</label><input id="shift-to" name="to" type="date" required min={today()} defaultValue={shiftDays(start, 6)} /></div>
      <fieldset className="field is-wide"><legend>Các thứ</legend><div className="day-picks">{weekdays.map((label, index) => <label key={label} className="chip"><input type="checkbox" name="days" value={index + 1} defaultChecked={index < 5} />{label}</label>)}</div></fieldset>
      <fieldset className="field"><legend>Ca trực</legend><div className="day-picks">{[1, 2].map((shift) => <label key={shift} className="chip"><input type="checkbox" name="shifts" value={shift} defaultChecked={shift === 1} />Ca {shift}</label>)}</div></fieldset>
      <div className="field"><label htmlFor="shift-remove">Việc cần làm</label><select id="shift-remove" name="remove" defaultValue="false"><option value="false">Thêm vào lịch</option><option value="true">Bỏ khỏi lịch</option></select></div>
      {preview && <div className="slot-preview is-wide" role="status"><p>{changed ? <><b>{preview.remove ? "Bỏ" : "Thêm"} {changed} ca</b>, từ {shortDay(preview.from)} đến {shortDay(preview.to)}.</> : "Không có ca nào thay đổi."}{changed < preview.slots.length && changed > 0 && ` ${preview.slots.length - changed} ca đã đúng sẵn.`}</p></div>}
      <div className="reject-actions is-wide">
        <button type="button" className="button button-secondary" disabled={busy} onClick={onClose}>Hủy</button>
        <LoadingButton type="submit" className="button button-primary" loading={busy} disabled={Boolean(preview) && !changed}>{preview ? "Lưu lịch" : "Xem trước"}</LoadingButton>
      </div>
    </form>
  );
}
