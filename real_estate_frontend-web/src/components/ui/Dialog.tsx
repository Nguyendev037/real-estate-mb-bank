import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { LoadingButton } from "./LoadingButton";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "center" | "right" | "bottom";
  footer?: ReactNode;
  children: ReactNode;
  busy?: boolean;
}

export function Dialog({ open, onClose, title, side = "center", footer, children, busy = false }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog ref={dialog} className={`dialog is-${side}`} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
      onClose={() => { if (open) onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      {open && (
        <div className="dialog-panel">
          <header>
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="icon-button" aria-label="Đóng" disabled={busy} onClick={onClose}><X aria-hidden="true" /></button>
          </header>
          <div className="dialog-body">{children}</div>
          {footer && <footer>{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmLabel, cancelLabel = "Hủy", tone = "danger", busy = false, error }: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  busy?: boolean;
  error?: string;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} busy={busy} footer={<>
      <button type="button" className="button button-secondary" disabled={busy} onClick={onClose}>{cancelLabel}</button>
      <LoadingButton type="button" className={`button ${tone === "danger" ? "button-danger-solid" : "button-primary"}`} loading={busy} onClick={onConfirm}>{confirmLabel}</LoadingButton>
    </>}>
      {children}
      {error && <p className="form-error" role="alert">{error}</p>}
    </Dialog>
  );
}
