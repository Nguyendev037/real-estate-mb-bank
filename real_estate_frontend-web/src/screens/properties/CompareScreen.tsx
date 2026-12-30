import { useEffect, useState } from "react";
import { CircleAlert, Columns3, MessageCircleQuestion, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { PropertyImage } from "../../components/property/PropertyImage";
import { SkeletonBlock } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { useAssistant } from "../../features/assistant/context";
import { MAX_COMPARE, parseCompareIds, useCompare } from "../../features/compare/compareStore";
import { propertyApi } from "../../services/api/property/propertyApi";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatArea, formatMoney, formatPlace } from "../../utils/format";

const ROWS: [string, (property: Property) => string | number | undefined][] = [
  ["Mua hay thuê", (property) => (property.typeId === 2 ? "Cho thuê" : "Mua bán")],
  ["Giá", (property) => formatMoney(property.price)],
  ["Giá mỗi m²", (property) => property.typeId === 2 ? "Không tính cho tin thuê"
    : property.price && property.area ? formatMoney(Math.round(property.price / property.area)) : undefined],
  ["Diện tích", (property) => formatArea(property.area)],
  ["Khu vực", formatPlace],
  ["Phòng ngủ", (property) => property.bedroomCount],
  ["Phòng tắm", (property) => property.bathroomCount],
  ["Số tầng", (property) => property.floorCount],
  ["Hướng", (property) => property.direction],
  ["Pháp lý", (property) => property.legal],
  ["Phân khúc", (property) => property.categoryName],
];

export function ComparePage() {
  const [params] = useSearchParams();
  const compare = useCompare();
  const { ask } = useAssistant();
  const ids = params.has("ids") ? parseCompareIds(params.get("ids")) : compare.ids;
  const key = ids.join(",");
  const [loaded, setLoaded] = useState<{ key: string; items: Property[]; missing: number; failed: boolean }>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    let active = true;
    Promise.allSettled(key.split(",").map((id) => propertyApi.getById(id))).then((results) => {
      if (!active) return;
      const items = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
      setLoaded({ key, items, missing: results.length - items.length, failed: !items.length });
    });
    return () => { active = false; };
  }, [key, attempt]);

  const current = loaded?.key === key ? loaded : undefined;
  const without = (id: number) => compare.hrefFor(ids.filter((item) => item !== id));

  return (
    <div className="page-shell">
      <title>So sánh tin | Nhà Thật</title>
      <div className="container">
        <PageHeader title="So sánh tin" description="Chỗ khác nhau được in đậm. Số liệu lấy từ chính tin đăng." />
        {!ids.length ? (
          <State icon={<Columns3 />} title="Chưa chọn tin để so sánh" text={`Đánh dấu ô “So sánh” trên 2 đến ${MAX_COMPARE} tin rồi quay lại đây.`}
            action={<Link className="button button-primary" to="/properties">Tìm nhà</Link>} />
        ) : !current ? (
          <SkeletonBlock className="is-table" />
        ) : current.failed ? (
          <State tone="error" icon={<CircleAlert />} title="Chưa mở được các tin này" text="Tin có thể đã được gỡ, hoặc kết nối đang gián đoạn."
            action={<button type="button" className="button button-secondary" onClick={() => { setLoaded(undefined); setAttempt((value) => value + 1); }}>Thử lại</button>} />
        ) : (
          <>
            {current.missing > 0 && <p className="compare-note" role="status">{current.missing} tin không còn hiển thị nên đã được bỏ khỏi bảng.</p>}
            <div className="compare-scroll" data-scroll-x tabIndex={0} role="region" aria-label="Bảng so sánh, cuộn ngang để xem thêm">
              <table className="compare-table">
                <thead>
                  <tr>
                    <td />
                    {current.items.map((property) => (
                      <th scope="col" key={property.id}>
                        <PropertyImage src={getPropertyImages(property)[0]} alt="" loading="eager" />
                        <Link to={`/properties/${property.id}`}>{property.title}</Link>
                        {ids.length > 1 && <Link className="icon-button" to={without(property.id)} aria-label={`Bỏ ${property.title} khỏi bảng`}><X aria-hidden="true" /></Link>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([label, read]) => {
                    const values = current.items.map(read);
                    const differs = new Set(values).size > 1;
                    return (
                      <tr key={label} className={differs ? "is-different" : undefined}>
                        <th scope="row">{label}</th>
                        {values.map((value, index) => <td key={current.items[index].id}>{value || <span className="is-missing">Chưa ghi</span>}</td>)}
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="row">Hỏi thêm</th>
                    {current.items.map((property) => (
                      <td key={property.id}>
                        <button type="button" className="text-link" onClick={() => ask({ property: { id: property.id, title: property.title } })}>
                          <MessageCircleQuestion aria-hidden="true" /> Hỏi AI về tin này
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
