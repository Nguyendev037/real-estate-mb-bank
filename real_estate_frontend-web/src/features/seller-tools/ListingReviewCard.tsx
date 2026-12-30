import { MessageCircleQuestion, Pencil } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useAssistant } from "../assistant/context";
import type { Property } from "../../types";
import { formatDate, statusLabel, statusTone } from "../../utils/format";

export function ListingReviewCard({ property }: { property: Property }) {
  const { ask } = useAssistant();
  return (
    <aside className="listing-review-card" aria-labelledby="listing-review-status">
      <header className="listing-review-header">
        <h2 id="listing-review-status">Trạng thái tin</h2>
        <StatusBadge tone={statusTone(property.status)}>{statusLabel(property.status)}</StatusBadge>
      </header>
      <dl className="listing-review-dates">
        <div><dt>Ngày đăng</dt><dd>{formatDate(property.createdDate)}</dd></div>
        {property.reviewedAt && <div><dt>Lần xét duyệt gần nhất</dt><dd>{formatDate(property.reviewedAt)}</dd></div>}
      </dl>
      {property.status === "Từ chối" && (
        <div className="listing-review-actions">
          {property.rejectionReason && <section className="listing-review-reason">
            <h3>Lý do từ chối</h3>
            <p>{property.rejectionReason}</p>
          </section>}
          <Link className="button button-primary full" to={`/seller/properties/${property.id}/edit`}>
            <Pencil size={16} aria-hidden="true" /> Sửa và gửi lại
          </Link>
        </div>
      )}
      {property.status === "Đang mở bán" && (
        <div className="listing-review-actions">
          <Link className="button button-secondary full" to={`/properties/${property.id}`}>Xem như người mua</Link>
          <button type="button" className="button button-secondary full"
            onClick={() => ask({ property: { id: property.id, title: property.title }, question: "Tóm tắt tin này cho người đang tìm nhà.", send: true })}>
            <MessageCircleQuestion aria-hidden="true" /> Xem AI nói gì về tin này
          </button>
          <p className="field-hint">Trợ lý AI có thể cần thêm thời gian để cập nhật tin vừa duyệt.</p>
        </div>
      )}
    </aside>
  );
}
