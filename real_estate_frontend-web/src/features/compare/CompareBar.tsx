import { Link } from "../../components/ui/Navigation";
import { useCompare } from "./compareStore";

export function CompareBar() {
  const { ids, hrefFor, clear } = useCompare();
  if (!ids.length) return null;
  return (
    <section className="compare-bar" aria-label="Tin đang chọn để so sánh">
      <p aria-live="polite">{ids.length < 2 ? "Đã chọn 1 tin. Chọn thêm để so sánh." : `Đã chọn ${ids.length} tin`}</p>
      {ids.length > 1 && <Link className="button button-primary button-small" to={hrefFor(ids)}>So sánh</Link>}
      <button type="button" className="text-link" onClick={clear}>Bỏ chọn</button>
    </section>
  );
}
