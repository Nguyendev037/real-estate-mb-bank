import { HouseArt } from "../../components/house/HouseArt";
import { Link } from "../../components/ui/Navigation";
import { countable, tally } from "../../entities/need/facets";
import type { Catalog } from "../../entities/need/parseNeed";
import type { Property } from "../../types";

/** Chọn loại nhà bằng hình. Số bên cạnh là số tin khớp các tiêu chí còn lại. */
export function KindTabs({ catalog, properties, params, hrefWith }: {
  catalog: Catalog;
  properties: Property[];
  params: URLSearchParams;
  hrefWith: (key: "categoryId", value: string) => string;
}) {
  const pool = countable(properties, params, ["categoryId"]);
  const counts = tally(pool, (property) => property.categoryId);
  const active = params.get("categoryId") || "";
  const kinds = catalog.categories.filter((item) => counts.get(item.id) || String(item.id) === active);
  if (kinds.length < 2) return null;
  return (
    <nav className="kind-tabs" aria-label="Loại nhà" data-scroll-x>
      <Link to={hrefWith("categoryId", "")} aria-current={active ? undefined : "true"}>
        <span className="kind-all"><HouseArt shape={{ id: 4, categoryName: "Nhà riêng", floorCount: 2 }} /><HouseArt shape={{ id: 3, categoryName: "Căn hộ" }} /></span>
        <strong>Tất cả</strong><small>{pool.length} tin</small>
      </Link>
      {kinds.map((item) => (
        <Link key={item.id} to={hrefWith("categoryId", String(item.id))} aria-current={String(item.id) === active ? "true" : undefined}>
          <HouseArt shape={{ id: item.id === 1 ? 5 : 7, categoryName: item.name, floorCount: 3 }} />
          <strong>{item.name}</strong><small>{counts.get(item.id) || 0} tin</small>
        </Link>
      ))}
    </nav>
  );
}
