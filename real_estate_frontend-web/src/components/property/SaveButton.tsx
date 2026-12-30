import { useEffect, useRef, useState } from "react";
import { Bookmark, LoaderCircle } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useNavigate } from "../../hooks/useNavigate";
import { session } from "../../services/api/core/session";
import { favoriteApi, favoriteStore } from "../../services/api/favorite/favoriteApi";

/** `labelled` hiện chữ cạnh icon, dùng ở trang chi tiết. */
export function SaveButton({ propertyId, labelled = false }: { propertyId: number; labelled?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [saved, setSaved] = useState(() => favoriteStore.get().includes(propertyId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  useEffect(() => {
    const sync = () => setSaved(favoriteStore.get().includes(propertyId));
    sync();
    addEventListener("favorites-change", sync);
    return () => removeEventListener("favorites-change", sync);
  }, [propertyId]);

  async function toggle() {
    if (submitting.current) return;
    if (!session.token) {
      navigate(`/login?returnTo=${encodeURIComponent(location.pathname + location.search)}&saveProperty=${propertyId}`);
      return;
    }
    submitting.current = true;
    setError("");
    setSaving(true);
    try {
      await favoriteApi.set(propertyId, !saved);
      setSaved(!saved);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa lưu được tin. Hãy thử lại.");
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  const label = saved ? "Bỏ lưu tin" : "Lưu tin";
  return (
    <>
      <button type="button" className={`${labelled ? "button button-secondary button-small" : "save-property"}${saved ? " saved" : ""}`}
        onClick={toggle} disabled={saving} aria-busy={saving} aria-pressed={saved} aria-label={labelled ? undefined : label} title={labelled ? undefined : label}>
        {saving ? <LoaderCircle className="spin" aria-hidden="true" /> : <Bookmark aria-hidden="true" fill={saved ? "currentColor" : "none"} />}
        {labelled && (saved ? "Đã lưu" : "Lưu tin")}
      </button>
      {error && <p className="form-error save-error" role="alert">{error}</p>}
    </>
  );
}
