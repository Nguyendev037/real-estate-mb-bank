import { useState } from "react";
import { Dialog } from "../../components/ui/Dialog";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { toast } from "../../components/ui/toast";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { Assignable } from "../../services/api/admin/adminApi";

export interface AssignTarget { kind: Assignable; id: number; name: string }

/** Giao một tin, một liên hệ hoặc một khách cho nhân viên. */
export function AssignDialog({ target, onClose }: { target?: AssignTarget; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Dialog open={Boolean(target)} onClose={onClose} title="Giao việc" busy={busy} footer={<>
      <button type="button" className="button button-secondary" disabled={busy} onClick={onClose}>Hủy</button>
      <LoadingButton type="submit" form="assign-form" className="button button-primary" loading={busy} loadingLabel="Đang giao…">Giao việc</LoadingButton>
    </>}>
      {target && <AssignForm key={`${target.kind}-${target.id}`} target={target} error={error} onSubmit={async (staffIds) => {
        setBusy(true);
        setError("");
        try {
          await adminApi.assign(target.kind, target.id, staffIds);
          toast(staffIds.length ? `Đã giao cho ${staffIds.length} nhân viên.` : "Đã bỏ phân công.");
          onClose();
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : "Chưa giao được việc.");
        } finally {
          setBusy(false);
        }
      }} />}
    </Dialog>
  );
}

function AssignForm({ target, error, onSubmit }: { target: AssignTarget; error: string; onSubmit: (staffIds: number[]) => void }) {
  const { data, error: failed } = useLoad(`assign-${target.kind}-${target.id}`, async () => {
    const [people, assigned] = await Promise.all([adminApi.workload(), adminApi.assigned(target.kind, target.id)]);
    return { people, assigned };
  });
  return (
    <form id="assign-form" onSubmit={(event) => {
      event.preventDefault();
      onSubmit(new FormData(event.currentTarget).getAll("staff").map(Number));
    }}>
      <p>Chọn người xử lý <b>{target.name}</b>.</p>
      {(error || failed) && <p className="form-error" role="alert">{error || failed}</p>}
      {data && (data.people.length ? (
        <ul className="pick-list">
          {data.people.map((person, index) => (
            <li key={person.id}><label>
              <input type="checkbox" name="staff" value={person.id} defaultChecked={data.assigned.includes(person.id)} />
              <span>{person.name || person.username}<small>{person.onDuty ? "Đang trực, " : ""}{person.waiting ? `đang giữ ${person.waiting} tin chờ duyệt` : "chưa giữ tin nào"}</small></span>
              {index === 0 && person.onDuty && <StatusBadge tone="ok">Nên giao</StatusBadge>}
            </label></li>
          ))}
        </ul>
      ) : <p>Chưa có nhân viên nào. Hãy tạo tài khoản với vai trò nhân viên trước.</p>)}
    </form>
  );
}
