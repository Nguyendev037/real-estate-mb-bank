import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { PropertyCard } from "../../components/property/PropertyCard";
import { Link } from "../../components/ui/Navigation";
import { PriceRange } from "../../components/ui/PriceRange";
import { districtName } from "../../entities/need/useCatalog";
import { priceScale } from "../../entities/price/priceScale";
import type { Property } from "../../types";
import { formatArea, formatMoney } from "../../utils/format";

const TYPES = [[1, "Mua"], [2, "Thuê"]] as const;

function most(properties: Property[]) {
  const counts = new Map<string, number>();
  properties.forEach((property) => {
    const name = districtName(property);
    if (name) counts.set(name, (counts.get(name) || 0) + 1);
  });
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
}

export function BudgetExplorer({ properties }: { properties: Property[] }) {
  const [typeId, setTypeId] = useState<1 | 2>(1);
  const [steps, setSteps] = useState<Partial<Record<1 | 2, number>>>({});
  const priced = useMemo(() => properties.filter((property) => property.typeId === typeId && property.price), [properties, typeId]);
  const scale = useMemo(() => priceScale(priced, 28), [priced]);
  if (!scale) return null;

  const step = steps[typeId] ?? scale.toStep(scale.median);
  const budget = scale.toPrice(step);
  const within = priced.filter((property) => property.price! <= budget);
  const nearest = [...within].sort((a, b) => b.price! - a.price!).slice(0, 3);
  const month = typeId === 2 ? "/tháng" : "";
  const facts = [
    ["Rộng nhất", formatArea(Math.max(0, ...within.map((property) => property.area || 0)))],
    ["Nhiều phòng ngủ nhất", Math.max(0, ...within.map((property) => property.bedroomCount || 0)) || undefined],
    ["Nhiều tin nhất ở", most(within)],
  ].filter(([, value]) => value);

  return (
    <section className="home-section home-budget" aria-labelledby="home-budget">
      <div className="container">
        <div className="budget-panel">
          <div>
            <h2 id="home-budget">Ngân sách này thì có gì?</h2>
            <p className="home-lead">Kéo thanh giá, ba tin sát ngân sách nhất đổi theo ngay.</p>
            <div className="segmented" role="group" aria-label="Mua hay thuê">
              {TYPES.map(([id, label]) => <button type="button" key={id} aria-pressed={typeId === id} onClick={() => setTypeId(id)}>{label}</button>)}
            </div>
          </div>
          <div className="budget-control">
            <p className="budget-value">Đến <strong>{formatMoney(budget)}</strong>{month}</p>
            <PriceRange {...scale} step={step} onStep={(next) => setSteps((current) => ({ ...current, [typeId]: next }))}
              label={typeId === 2 ? "Tiền thuê mỗi tháng tối đa" : "Giá mua tối đa"} valueText={`${formatMoney(budget)}${month}, ${within.length} tin`} />
          </div>
          <dl className="budget-facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <Link className="button button-primary" to={`/properties?typeId=${typeId}&toPrice=${budget}`} aria-disabled={!within.length || undefined}>
            {within.length ? `Xem ${within.length} tin` : "Chưa có tin ở mức này"} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="budget-results">
          {nearest.length
            ? nearest.map((property) => <PropertyCard key={property.id} property={property} />)
            : <p className="budget-none">Chưa có tin nào dưới {formatMoney(budget)}{month}. Kéo thanh giá sang phải để xem.</p>}
        </div>
      </div>
    </section>
  );
}
