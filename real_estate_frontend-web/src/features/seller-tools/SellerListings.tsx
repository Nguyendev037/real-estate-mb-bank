import { useState, useRef } from "react";
import { CircleAlert, CircleCheck, Clock, Trash2 } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { toast } from "../../components/ui/toast";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { PropertyImage } from "../../components/property/PropertyImage";
import { getPropertyImages } from "../../services/images/propertyImages";
import { sellerApi } from "../../services/api/seller/sellerApi";
import type { Property } from "../../types";
import { formatArea, formatDay, formatMoney, statusLabel, statusTone, formatPlace } from "../../utils/format";

export function SellerListings({ items, refresh }: { items: Property[]; refresh: () => void }) {
  const [selected, select] = useState<Property>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  async function remove() {
    if (!selected || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      await sellerApi.remove(selected.id);
      select(undefined);
      toast("Đã xóa tin.");
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chưa xóa được tin. Vui lòng thử lại.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      {items.map((item) => {
        const { id, title, status, rejectionReason } = item;
        const tone = statusTone(status);
        return (
          <article className="seller-row" key={id}>
            <PropertyImage
              src={getPropertyImages(item)[0]}
              alt=""
              width={112}
              height={84}
              loading="lazy"
            />
            <div>
              <h3>
                <Link to={`/seller/properties/${id}`}>{title}</Link>
              </h3>
              <p>{[formatArea(item.area), formatPlace(item)].filter(Boolean).join(" · ")}</p>
              {item.createdDate && <p>Đăng ngày {formatDay(item.createdDate)}</p>}
              {tone === "danger" && rejectionReason && (
                <p className="seller-row-reason">
                  <CircleAlert /> Lý do từ chối: {rejectionReason}
                </p>
              )}
            </div>
            <div className="seller-row-side">
              <strong>{formatMoney(item.price)}</strong>
              <StatusBadge
                tone={tone}
                icon={
                  tone === "ok" ? (
                    <CircleCheck />
                  ) : tone === "warn" ? (
                    <Clock />
                  ) : tone === "danger" ? (
                    <CircleAlert />
                  ) : (
                    <Trash2 />
                  )
                }
              >
                {statusLabel(status)}
              </StatusBadge>
            </div>
            <div className="seller-row-actions">
              {tone === "danger" && (
                <Link className="button button-secondary button-small" to={`/seller/properties/${id}/edit`}>
                  Sửa và gửi lại
                </Link>
              )}
              {tone === "ok" && (
                <Link className="text-link" to={`/properties/${id}`}>
                  Xem như người mua
                </Link>
              )}
              {status !== "Đã xóa" && (
                <button
                  className="icon-button"
                  aria-label={`Xóa tin ${title}`}
                  onClick={() => {
                    setError("");
                    select(item);
                  }}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          </article>
        );
      })}
      <ConfirmDialog
        open={!!selected}
        onClose={() => select(undefined)}
        onConfirm={remove}
        title="Xóa tin này?"
        confirmLabel="Xóa tin"
        cancelLabel="Giữ lại tin"
        busy={busy}
        error={error}
      >
        <p className="seller-delete">
          Tin “{selected?.title}” sẽ không còn hiển thị với người mua. Bạn không tự khôi phục được tin đã xóa.
        </p>
      </ConfirmDialog>
    </>
  );
}
