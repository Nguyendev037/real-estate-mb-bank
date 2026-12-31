import { useId, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Dialog } from "../../components/ui/Dialog";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { ApiError } from "../../services/api/core/http";
import { AdminField } from "./AdminField";
import type { FieldSpec } from "./AdminField";

/** Form trong hộp thoại: tự gom dữ liệu, tự hiện lỗi của máy chủ ngay dưới ô bị sai. */
export function FormDialog({ open, onClose, title, fields, values = {}, submitLabel = "Lưu", onSubmit, children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  fields: FieldSpec[];
  values?: Record<string, unknown>;
  submitLabel?: string;
  onSubmit: (data: FormData) => Promise<void>;
  children?: ReactNode;
}) {
  const formId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const close = () => { setError(""); setWrong({}); onClose(); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setWrong({});
    try {
      await onSubmit(data);
      close();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa lưu được. Hãy thử lại.");
      if (failure instanceof ApiError) setWrong(failure.fields);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onClose={close} title={title} busy={busy} footer={<>
      <button type="button" className="button button-secondary" disabled={busy} onClick={close}>Hủy</button>
      <LoadingButton type="submit" form={formId} className="button button-primary" loading={busy} loadingLabel="Đang lưu…">{submitLabel}</LoadingButton>
    </>}>
      <form id={formId} className="admin-form" onSubmit={submit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        {children}
        {fields.map((field) => <AdminField key={field.name} field={field} value={values[field.name]} error={wrong[field.name]} />)}
      </form>
    </Dialog>
  );
}
