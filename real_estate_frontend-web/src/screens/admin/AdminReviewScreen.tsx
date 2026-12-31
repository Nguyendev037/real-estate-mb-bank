import { useEffect, useState } from "react";
import { ChevronLeft, CircleAlert, ClipboardCheck, ImageOff } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { PropertyImage } from "../../components/property/PropertyImage";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { Link } from "../../components/ui/Navigation";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import { AssignDialog } from "../../features/admin/AssignDialog";
import { ListingAssistant } from "../../features/admin/ListingAssistant";
import { RejectDialog } from "../../features/admin/RejectDialog";
import { useWorkspace } from "../../features/admin/workspace";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { AdminProperty } from "../../services/api/admin/adminApi";
import { formatArea, formatDate, formatPlace, formatPrice } from "../../utils/format";
import { waitedOverADay, waitingFor } from "../../utils/waiting";

const QUEUE_SIZE = 50;
const PHOTOS_SHOWN = 5;

export function AdminReviewScreen() {
  const [search, setSearch] = useSearchParams();
  const { refresh } = useWorkspace();
  const queue = useLoad("review-queue", () => adminApi.properties({ status: "Chờ duyệt", oldestFirst: true, size: QUEUE_SIZE }));
  const items = queue.data?.items ?? [];
  const picked = Number(search.get("id")) || undefined;
  // Màn hình rộng luôn mở sẵn tin chờ lâu nhất; điện thoại chỉ mở khi đã chọn.
  const current = items.find((item) => item.id === picked) ?? items[0];
  const open = (id?: number, replace = false) => setSearch(id ? { id: String(id) } : {}, { replace, preventScrollReset: true });

  function finish(done: AdminProperty, message: string) {
    const index = items.findIndex((item) => item.id === done.id);
    const next = items[index + 1] ?? items[index - 1];
    toast(message);
    open(picked ? next?.id : undefined, true);
    queue.reload();
    refresh();
  }

  if (queue.error) return <section className="admin-page"><State tone="error" icon={<CircleAlert />} title="Chưa tải được hàng chờ" text={queue.error} action={<button type="button" className="button button-secondary" onClick={queue.reload}>Thử lại</button>} /></section>;
  if (queue.data && !current) {
    return (
      <section className="admin-page"><State icon={<ClipboardCheck />} title="Đã duyệt hết" text="Không còn tin nào chờ. Tin mới gửi lên sẽ hiện ở đây."
        action={<Link className="button button-secondary" to="/admin/properties">Xem tất cả tin đăng</Link>} /></section>
    );
  }
  return (
    <section className="review" data-picked={picked ? "" : undefined}>
      <div className="review-queue">
        <header><h1>Duyệt tin</h1><span>{queue.data ? `${queue.data.total} tin, chờ lâu nhất ở trên` : "Đang tải…"}</span></header>
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" aria-current={item.id === current?.id || undefined} onClick={() => open(item.id)}>
                <span className="review-thumb"><PropertyImage src={item.images?.[0] ?? item.image} alt="" loading="lazy" /></span>
                <b>{item.title}</b>
                <span><i>{formatPrice(item)}</i><small data-late={waitedOverADay(item.createdDate) || undefined}>chờ {waitingFor(item.createdDate)}</small></span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      {current && <Dossier key={current.id} id={current.id} onDone={finish} onBack={() => open()} onStale={() => { queue.reload(); refresh(); }} />}
    </section>
  );
}

function Dossier({ id, onDone, onBack, onStale }: { id: number; onDone: (property: AdminProperty, message: string) => void; onBack: () => void; onStale: () => void }) {
  const { workspace } = useWorkspace();
  const { data: property, error, reload } = useLoad(`review-${id}`, () => adminApi.property(id));
  const review = useLoad(`review-check-${id}`, () => adminApi.reviewListing(id));
  const [dialog, setDialog] = useState<"approve" | "reject" | "assign">();
  const [reasons, setReasons] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  useEffect(() => {
    if (!property) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]") || (event.target as HTMLElement).closest("input, textarea, select")) return;
      const key = event.key.toLowerCase();
      if (key === "d") setDialog("approve");
      else if (key === "t") setDialog("reject");
      else return;
      event.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [property]);

  if (error) return <div className="dossier"><State tone="error" icon={<CircleAlert />} title="Chưa mở được tin này" text={error} action={<button type="button" className="button button-secondary" onClick={reload}>Thử lại</button>} /></div>;
  if (!property) return <div className="dossier"><div className="dossier-scroll"><div className="skeleton-block is-table" role="status" aria-label="Đang tải tin" /></div></div>;

  async function decide(status: "Đang mở bán" | "Từ chối", rejectionReason?: string) {
    await adminApi.saveProperty({ ...property, status, rejectionReason });
  }
  async function approve() {
    if (!property) return;
    setBusy(true);
    setFailure("");
    try {
      await decide("Đang mở bán");
      setDialog(undefined);
      onDone(property, "Đã duyệt. Tin đang hiển thị trên Nhà Thật.");
    } catch (problem) {
      setFailure(problem instanceof Error ? problem.message : "Chưa duyệt được.");
      onStale();
    } finally {
      setBusy(false);
    }
  }
  const photos = property.images ?? [];
  const facts = [
    ["Diện tích", formatArea(property.area)], ["Phòng ngủ", property.bedroomCount], ["Phòng tắm", property.bathroomCount],
    ["Số tầng", property.floorCount], ["Hướng", property.direction], ["Pháp lý", property.legal],
  ].filter(([, value]) => value);
  return (
    <article className="dossier">
      <div className="dossier-scroll" tabIndex={0} aria-label="Nội dung tin">
        <button type="button" className="back-link dossier-back" onClick={onBack}><ChevronLeft aria-hidden="true" />Hàng chờ</button>
        <p className="dossier-meta"><span>Tin #{property.id}, {property.typeName}, {property.categoryName}</span><span>Gửi lúc {formatDate(property.createdDate)}</span></p>
        {photos.length ? (
          <div className="dossier-photos" data-count={Math.min(photos.length, PHOTOS_SHOWN)}>
            {photos.slice(0, PHOTOS_SHOWN).map((photo, index) => (
              <a key={photo} href={photo} target="_blank" rel="noreferrer" aria-label={`Mở ảnh ${index + 1}`}>
                <PropertyImage src={photo} alt="" />{index === PHOTOS_SHOWN - 1 && photos.length > PHOTOS_SHOWN && <span>+{photos.length - PHOTOS_SHOWN} ảnh</span>}
              </a>
            ))}
          </div>
        ) : <p className="dossier-no-photos"><ImageOff aria-hidden="true" />Tin này chưa có ảnh nào.</p>}
        <h2>{property.title}</h2>
        <p className="dossier-price"><b>{formatPrice(property)}</b><span>{formatPlace(property)}</span></p>
        <div className="dossier-body">
          <div>
            <dl className="dossier-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <h3>Mô tả</h3>
            <p className="dossier-text">{property.description?.trim() || "Người đăng chưa viết mô tả."}</p>
            <h3>Người đăng</h3>
            <p className="dossier-owner"><b>{property.userFullname || "Chưa có tên"}</b>{property.userPhone && <a href={`tel:${property.userPhone}`}>{property.userPhone}</a>}{property.userEmail && <a href={`mailto:${property.userEmail}`}>{property.userEmail}</a>}</p>
          </div>
          <ListingAssistant property={property} review={review.data} failed={review.error} picked={reasons} onPick={(note) => { setReasons((list) => [...list, note.suggestion]); toast("Đã thêm vào lý do từ chối."); }} />
        </div>
      </div>
      <footer className="dossier-actions">
        <p>Phím tắt: <kbd>T</kbd> từ chối, <kbd>D</kbd> duyệt</p>
        {workspace?.admin && <button type="button" className="button button-quiet" onClick={() => setDialog("assign")}>Giao việc</button>}
        <Link className="button button-secondary" to={`/admin/properties/${property.id}/edit?from=review`}>Sửa</Link>
        <button type="button" className="button button-danger" onClick={() => setDialog("reject")}>Từ chối{reasons.length > 0 && ` (${reasons.length})`}</button>
        <button type="button" className="button button-primary" onClick={() => setDialog("approve")}>Duyệt tin</button>
      </footer>
      <ConfirmDialog tone="primary" open={dialog === "approve"} onClose={() => { setDialog(undefined); setFailure(""); }} onConfirm={approve} title="Duyệt tin này?" confirmLabel="Duyệt tin" busy={busy} error={failure}>
        <p><b>{property.title}</b> sẽ hiện ngay trên Nhà Thật và người đăng nhận được email.</p>
      </ConfirmDialog>
      <RejectDialog open={dialog === "reject"} title={property.title} initial={reasons} onClose={() => setDialog(undefined)} onReject={async (reason) => {
        await decide("Từ chối", reason);
        setDialog(undefined);
        onDone(property, "Đã từ chối và gửi lý do cho người đăng.");
      }} />
      <AssignDialog target={dialog === "assign" ? { kind: "properties", id: property.id, name: property.title } : undefined} onClose={() => setDialog(undefined)} />
    </article>
  );
}
