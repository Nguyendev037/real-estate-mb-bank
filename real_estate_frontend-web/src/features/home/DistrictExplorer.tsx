import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { PropertyImage } from "../../components/property/PropertyImage";
import { Link } from "../../components/ui/Navigation";
import type { Catalog } from "../../entities/need/parseNeed";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatMoney, formatPrice } from "../../utils/format";

const lowest = (properties: Property[], typeId: number) => {
  const prices = properties.filter((property) => property.typeId === typeId && property.price).map((property) => property.price!);
  return prices.length ? formatMoney(Math.min(...prices)) : undefined;
};

export function DistrictExplorer({ catalog, properties }: { catalog: Catalog; properties: Property[] }) {
  const [active, setActive] = useState(0);
  const areas = useMemo(() => {
    const covers = new Set<string>();
    return catalog.districts.slice(0, 7).map((district) => {
      const items = properties.filter((property) => property.districtId === district.id);
      const fresh = (property: Property) => getPropertyImages(property)[0] && !covers.has(getPropertyImages(property)[0]);
      const cover = items.find(fresh) || items.find((property) => getPropertyImages(property)[0]) || items[0];
      if (cover) covers.add(getPropertyImages(cover)[0]);
      return { ...district, cover, buy: lowest(items, 1), rent: lowest(items, 2) };
    });
  }, [catalog, properties]);
  if (!areas.length) return null;
  const shown = areas[Math.min(active, areas.length - 1)];

  return (
    <section className="home-section container home-districts" aria-labelledby="home-districts">
      <div>
        <h2 id="home-districts">Nhà đang có ở đâu</h2>
        <ul>
          {areas.map((area, index) => (
            <li key={area.id} className={area === shown ? "is-active" : undefined}>
              <Link to={`/properties?districtId=${area.id}`} onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)}>
                <strong>{area.name}</strong>
                <span>{[area.buy && `Mua từ ${area.buy}`, area.rent && `Thuê từ ${area.rent}/tháng`].filter(Boolean).join(" · ")}</span>
                <em>{area.count} tin</em>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <Link className="text-link" to="/properties">Xem mọi khu vực</Link>
      </div>
      {shown.cover && (
        <Link className="district-cover" to={`/properties/${shown.cover.id}`} key={shown.cover.id}>
          <PropertyImage src={getPropertyImages(shown.cover)[0]} art={shown.cover} alt="" loading="lazy" />
          <span><small>Một tin ở {shown.name}</small><strong>{shown.cover.title}</strong><b>{formatPrice(shown.cover)}</b></span>
        </Link>
      )}
    </section>
  );
}
