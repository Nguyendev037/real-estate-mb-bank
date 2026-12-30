import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { onToast } from "./toast";
import type { ToastMessage } from "./toast";

export function ToastHost() {
  const [item, setItem] = useState<ToastMessage>();
  const [paused, setPaused] = useState(false);

  useEffect(() => onToast((next) => { setPaused(false); setItem(next); }), []);
  useEffect(() => {
    if (!item || paused) return;
    const timer = window.setTimeout(() => setItem(undefined), 5000);
    return () => window.clearTimeout(timer);
  }, [item, paused]);

  return (
    <div role="status" aria-live="polite">
      {item && (
        <div className="toast" key={item.id}
          onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <span>{item.message}</span>
          {item.action && <button type="button" onClick={() => { item.action?.onClick(); setItem(undefined); }}>{item.action.label}</button>}
          <button type="button" className="icon-button" aria-label="Đóng thông báo" onClick={() => setItem(undefined)}><X aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
