import { useState } from "react";
import { ChevronLeft, ChevronRight, CircleAlert, Clock3, CopyPlus } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Avatar } from "../../components/ui/Avatar";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import { FormDialog } from "../../features/admin/FormDialog";
import { useWorkspace } from "../../features/admin/workspace";
import { shiftDays, shortDay } from "../../features/admin/week";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { Schedule, ShiftHours } from "../../services/api/admin/adminApi";

const hourFields = [
  { name: "firstStart", label: "Ca 1 bắt đầu" }, { name: "firstEnd", label: "Ca 1 kết thúc" },
  { name: "secondStart", label: "Ca 2 bắt đầu" }, { name: "secondEnd", label: "Ca 2 kết thúc" },
].map((field) => ({ ...field, type: "time" as const, required: true }));

export function AdminScheduleScreen() {
  const [search] = useSearchParams();
  const requested = search.get("week") ?? undefined;
  const { workspace, refresh } = useWorkspace();
  const { data, error, reload } = useLoad(`schedule-${requested}`, () => adminApi.schedule(requested));
  const [dialog, setDialog] = useState<"copy" | "hours">();
  const done = (message: string) => { setDialog(undefined); toast(message); reload(); refresh(); };

  if (error) return <section className="admin-page"><State tone="error" icon={<CircleAlert />} title="Chưa mở được lịch trực" text={error} action={<button type="button" className="button button-secondary" onClick={reload}>Thử lại</button>} /></section>;
  const week = data?.week;
  return (
    <section className="admin-page">
      <PageHeader title="Lịch trực" description="Ai nhận tin mới trong từng ca. Giờ theo Việt Nam."
        action={week && (
          <nav className="week-nav" aria-label="Chọn tuần">
            <Link className="icon-button" to={`?week=${shiftDays(week.start, -7)}`} aria-label="Tuần trước"><ChevronLeft aria-hidden="true" /></Link>
            <b>{shortDay(week.start)} đến {shortDay(week.end)}</b>
            <Link className="icon-button" to={`?week=${shiftDays(week.start, 7)}`} aria-label="Tuần sau"><ChevronRight aria-hidden="true" /></Link>
          </nav>
        )} />
      {week?.warning && <p className="form-error" role="status">{week.warning}</p>}
      {workspace?.admin && data && (
        <div className="admin-toolbar">
          <Link className="button button-primary" to={`/admin/staff?week=${data.week.start}`}>Xếp ca cho nhân viên</Link>
          {data.editable && <button type="button" className="button button-secondary" onClick={() => setDialog("copy")}><CopyPlus aria-hidden="true" />Chép lịch tuần trước</button>}
          {data.configuration && <button type="button" className="button button-secondary" onClick={() => setDialog("hours")}><Clock3 aria-hidden="true" />Đổi giờ ca</button>}
        </div>
      )}
      {data ? <Timetable schedule={data} me={workspace?.name} /> : <div className="skeleton-block is-table" role="status" aria-label="Đang tải lịch" />}
      {week && <CopyWeek open={dialog === "copy"} week={week} onClose={() => setDialog(undefined)} onDone={() => done("Đã chép lịch tuần trước.")} />}
      <FormDialog open={dialog === "hours"} onClose={() => setDialog(undefined)} title="Đổi giờ ca trực" fields={hourFields}
        values={Object.fromEntries(Object.entries(data?.configuration ?? {}).map(([name, value]) => [name, String(value).slice(0, 5)]))}
        onSubmit={async (form) => {
          await adminApi.saveShiftHours({ ...(Object.fromEntries(form) as unknown as ShiftHours), version: data?.configuration?.version ?? 0 });
          done("Đã đổi giờ ca cho các tuần mới.");
        }}><p>Giờ mới áp dụng cho tuần chưa lưu lịch. Tuần đã lưu giữ giờ cũ.</p></FormDialog>
    </section>
  );
}

function Timetable({ schedule: { week }, me }: { schedule: Schedule; me?: string }) {
  return (
    <div className="admin-table" data-scroll-x tabIndex={0} role="region" aria-label="Bảng lịch trực trong tuần">
      <table className="schedule">
        <thead><tr><th scope="col">Ca</th>{week.shifts[0]?.cells.map((cell) => <th key={cell.date} scope="col" data-today={cell.today || undefined}>{cell.label}<small>{shortDay(cell.date)}</small></th>)}</tr></thead>
        <tbody>
          {week.shifts.map((shift) => (
            <tr key={shift.number}>
              <th scope="row">Ca {shift.number}<small className="cell-sub">{shift.start.slice(0, 5)}–{shift.end.slice(0, 5)}</small></th>
              {shift.cells.map((cell) => (
                <td key={cell.date} data-today={cell.today || undefined}>
                  {cell.people.length ? (
                    <ul>{cell.people.map((person) => (
                      <li key={person.id} data-off={!person.enabled || !person.active || undefined} title={person.enabled && person.active ? person.name : `${person.name} đang tắt nhận việc`}>
                        <Avatar name={person.name} size={24} /><span>{person.name === me ? "Bạn" : person.name}</span>
                      </li>
                    ))}</ul>
                  ) : <span className="is-empty">Trống</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CopyWeek({ open, week, onClose, onDone }: { open: boolean; week: Schedule["week"]; onClose: () => void; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <ConfirmDialog tone="primary" open={open} onClose={() => { setError(""); onClose(); }} title="Chép lịch tuần trước?" confirmLabel="Chép lịch" busy={busy} error={error} onConfirm={async () => {
      setBusy(true);
      setError("");
      try { await adminApi.copyWeek({ week: week.start, version: week.version, empty: false }); onDone(); }
      catch (failure) { setError(failure instanceof Error ? failure.message : "Chưa chép được lịch."); }
      finally { setBusy(false); }
    }}><p>Lịch hiện có của tuần {shortDay(week.start)} đến {shortDay(week.end)} sẽ được thay bằng lịch tuần trước.</p></ConfirmDialog>
  );
}
