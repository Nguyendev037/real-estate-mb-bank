import { useMemo, useState } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { PriceRange } from "../../components/ui/PriceRange";
import { countable, tally } from "../../entities/need/facets";
import type { FilterKey } from "../../entities/need/needParams";
import type { Catalog } from "../../entities/need/parseNeed";
import { STEPS, priceScale } from "../../entities/price/priceScale";
import type { Property } from "../../types";
import { formatMoney } from "../../utils/format";

const TYPES = [["", "Tất cả"], ["1", "Mua"], ["2", "Thuê"]];
const FEW = 6;

/** Cột lọc luôn mở trên máy tính. Mỗi lựa chọn là một liên kết nên Back, Forward và chia sẻ đều đúng. */
export function FilterRail({ params, catalog, properties, hrefWith, onPrice, onMore }: {
  params: URLSearchParams;
  catalog: Catalog;
  properties: Property[];
  hrefWith: (key: FilterKey, value: string) => string;
  onPrice: (price: number | undefined) => void;
  onMore: () => void;
}) {
  const type = params.get("typeId") || "";
  const [expanded, setExpanded] = useState(false);
  const scale = useMemo(() => {
    if (!type) return undefined;
    return priceScale(countable(properties, params, ["toPrice", "fromPrice"]), 24) || priceScale(properties.filter((property) => String(property.typeId) === type), 24);
  }, [properties, params, type]);

  const applied = params.get("toPrice") || "";
  const [drag, setDrag] = useState<{ source: string; step: number }>();
  const step = drag?.source === `${type}:${applied}` ? drag.step : applied && scale ? scale.toStep(Number(applied)) : STEPS;
  const open = step >= STEPS;
  const month = type === "2" ? "/tháng" : "";
  const limit = scale ? (drag?.source !== `${type}:${applied}` && applied ? Number(applied) : scale.toPrice(step)) : 0;

  const bedrooms = tally(countable(properties, params, ["bedroomCount"]), (property) => property.bedroomCount || undefined);
  const districts = tally(countable(properties, params, ["districtId", "address"]), (property) => property.districtId);
  const chosen = params.get("districtId") || "";
  const areas = catalog.districts.filter((item) => districts.get(item.id) || String(item.id) === chosen)
    .sort((a, b) => (districts.get(b.id) || 0) - (districts.get(a.id) || 0));
  const visible = expanded ? areas : areas.filter((item, index) => index < FEW || String(item.id) === chosen);
  const rooms = params.get("bedroomCount") || "";

  return (
    <aside className="filter-rail" aria-label="Lọc tin">
      <nav className="segmented" aria-label="Mua hay thuê">
        {TYPES.map(([value, label]) => <Link key={label} to={hrefWith("typeId", value)} aria-current={type === value ? "true" : undefined}>{label}</Link>)}
      </nav>
      {scale && (
        <section>
          <h2>{type === "2" ? "Tiền thuê mỗi tháng" : "Giá mua"}</h2>
          <PriceRange {...scale} step={step} onStep={(next) => setDrag({ source: `${type}:${applied}`, step: next })}
            onCommit={() => { if (drag) onPrice(open ? undefined : scale.toPrice(step)); }}
            label={type === "2" ? "Tiền thuê mỗi tháng tối đa" : "Giá mua tối đa"} valueText={open ? "Không giới hạn" : `Đến ${formatMoney(limit)}${month}`} />
          <p className="rail-price">{open ? "Mọi mức giá" : <>Đến <strong>{formatMoney(limit)}</strong>{month}</>}</p>
        </section>
      )}
      {(bedrooms.size > 0 || rooms) && (
        <section>
          <h2>Phòng ngủ</h2>
          <div className="room-picks">
            <Link to={hrefWith("bedroomCount", "")} aria-current={rooms ? undefined : "true"}>Bất kỳ</Link>
            {[1, 2, 3, 4, 5].map((count) => (
              bedrooms.get(count) || rooms === String(count)
                ? <Link key={count} to={hrefWith("bedroomCount", String(count))} aria-current={rooms === String(count) ? "true" : undefined} aria-label={`${count} phòng ngủ, ${bedrooms.get(count) || 0} tin`}>{count}</Link>
                : <span key={count} aria-disabled="true">{count}</span>
            ))}
          </div>
        </section>
      )}
      {areas.length > 0 && (
        <section>
          <h2>Khu vực</h2>
          <ul>
            {visible.map((item) => {
              const on = String(item.id) === chosen;
              return (
                <li key={item.id}>
                  <Link to={hrefWith("districtId", on ? "" : String(item.id))} aria-current={on ? "true" : undefined}>
                    <span className="rail-box" aria-hidden="true">{on && <Check />}</span>{item.name}<small>{districts.get(item.id) || 0}</small>
                  </Link>
                </li>
              );
            })}
          </ul>
          {areas.length > visible.length && <button type="button" className="text-link" onClick={() => setExpanded(true)}>Thêm {areas.length - visible.length} khu vực</button>}
        </section>
      )}
      <button type="button" className="button button-secondary button-small" onClick={onMore} aria-haspopup="dialog"><SlidersHorizontal aria-hidden="true" /> Lọc chi tiết hơn</button>
    </aside>
  );
}
