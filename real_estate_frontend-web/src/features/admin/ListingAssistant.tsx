import { CircleAlert, CircleCheck, Plus, ScanSearch } from "lucide-react";
import type { AdminProperty, ListingReview, PriceCheck, ReviewNote } from "../../services/api/admin/adminApi";
import { formatMoney } from "../../utils/format";
import { checkListing } from "./listingChecks";

/** Trợ lý soát tin: nêu điểm lệch kèm bằng chứng. Người duyệt vẫn là người quyết định. */
export function ListingAssistant({ property, review, failed, picked, onPick }: {
  property: AdminProperty;
  review?: ListingReview;
  failed?: string;
  picked: string[];
  onPick: (note: ReviewNote) => void;
}) {
  const checks = checkListing(property);
  const missing = checks.filter((check) => !check.ok).length;
  const total = (review?.notes.length ?? 0) + missing + (review?.price?.suspicious ? 1 : 0);
  return (
    <section className="listing-assistant" aria-labelledby="assistant-title">
      <header>
        <ScanSearch aria-hidden="true" />
        <div>
          <h3 id="assistant-title">Trợ lý soát tin</h3>
          <p>{failed ? "Chưa soát được giá và tin trùng. Các mục dưới vẫn đúng." : !review ? "Đang đối chiếu…" : total ? `${total} điểm nên xem trước khi duyệt` : "Không thấy điểm lệch nào"}</p>
        </div>
      </header>
      {Boolean(review?.notes.length) && (
        <ul className="assistant-notes">
          {review?.notes.map((note) => {
            const added = picked.includes(note.suggestion);
            return (
              <li key={note.code}>
                <b>{note.title}</b>
                <p>{note.detail}</p>
                {note.quote && <blockquote>{note.quote}</blockquote>}
                <div>
                  {note.relatedId && <a className="button button-quiet button-small" href={`/admin/properties/${note.relatedId}/edit`} target="_blank" rel="noreferrer">Xem tin #{note.relatedId}</a>}
                  <button type="button" className="button button-quiet button-small" disabled={added} onClick={() => onPick(note)}>
                    {added ? "Đã thêm vào lý do" : <><Plus aria-hidden="true" />Thêm vào lý do từ chối</>}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {review?.price && <PriceScale price={review.price} />}
      {review && !review.price && Boolean(property.price && property.area) && <p className="assistant-aside">Chưa đủ 3 tin cùng loại đang hiển thị để so giá.</p>}
      <ul className="assistant-checks">
        {checks.map((check) => (
          <li key={check.label} data-ok={check.ok || undefined}>
            {check.ok ? <CircleCheck aria-label="Đủ" /> : <CircleAlert aria-label="Cần xem" />}
            <span>{check.label}</span><small>{check.detail}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Thước giá mỗi m²: vị trí của tin này giữa mức thấp nhất và cao nhất. */
function PriceScale({ price }: { price: PriceCheck }) {
  const low = Math.min(price.min, price.unitPrice), high = Math.max(price.max, price.unitPrice);
  const place = (value: number) => `${high === low ? 50 : ((value - low) / (high - low)) * 100}%`;
  const verdict = price.gapPercent === 0 ? "ngang mức giữa" : `${price.gapPercent > 0 ? "cao" : "thấp"} hơn mức giữa ${Math.abs(price.gapPercent)}%`;
  return (
    <div className="price-scale" data-suspicious={price.suspicious || undefined}>
      <p><b>{formatMoney(price.unitPrice)}/m²</b> <span>{verdict}</span></p>
      <div className="price-track" role="img" aria-label={`Thấp nhất ${formatMoney(price.min)}, mức giữa ${formatMoney(price.median)}, cao nhất ${formatMoney(price.max)} mỗi m²`}>
        <i className="is-median" style={{ left: place(price.median) }} /><i className="is-this" style={{ left: place(price.unitPrice) }} />
      </div>
      <p className="price-ends"><span>{formatMoney(low)}</span><span>{formatMoney(high)}</span></p>
      {price.suspicious && <p className="assistant-warning"><CircleAlert aria-hidden="true" />Lệch rất xa. Người đăng có thể gõ thừa hoặc thiếu số 0, hoặc nhầm bán với cho thuê.</p>}
      <p className="assistant-aside">So với {price.peerCount} tin cùng loại đang hiển thị, {price.scope}. Đây là giá rao, không phải định giá.</p>
    </div>
  );
}
