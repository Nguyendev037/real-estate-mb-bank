import { useEffect, useState } from "react";
import { propertyApi } from "../../services/api/property/propertyApi";
import type { Property } from "../../types";
import type { Catalog, CatalogItem } from "./parseNeed";

const NONE: Property[] = [];
const EMPTY: Catalog = { districts: [], categories: [] };
interface Snapshot { catalog: Catalog; properties: Property[] }
let cached: Snapshot | undefined;
let pending: Promise<Snapshot> | undefined;

/** Địa chỉ API trả về kết thúc bằng "…, phường, quận, thành phố". */
export const districtName = (property: Property) =>
  (property.addressDetail || "").split(",").map((part) => part.trim()).filter(Boolean).at(-2);

function build(properties: Property[]): Catalog {
  const count = (id: (property: Property) => number | undefined, name: (property: Property) => string | undefined) => {
    const items = new Map<number, CatalogItem>();
    properties.forEach((property) => {
      const key = id(property);
      const label = name(property);
      if (!key || !label) return;
      const item = items.get(key) || { id: key, name: label, count: 0 };
      item.count += 1;
      items.set(key, item);
    });
    return [...items.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi", { numeric: true }));
  };
  return {
    districts: count((property) => property.districtId, districtName),
    categories: count((property) => property.categoryId, (property) => property.categoryName),
  };
}

function load() {
  pending ??= propertyApi.list(new URLSearchParams({ page: "1", limit: "200" }))
    .then((page) => (cached = { catalog: build(page.content), properties: page.content }))
    .finally(() => { pending = undefined; });
  return pending;
}

/** Tin đang hiển thị, cùng quận và phân khúc của chúng. Tải một lần cho cả phiên. */
export function useCatalog() {
  const [snapshot, setSnapshot] = useState(cached);
  useEffect(() => {
    if (cached) return;
    let active = true;
    load().then((next) => { if (active) setSnapshot(next); }).catch(() => { if (active) setSnapshot({ catalog: EMPTY, properties: [] }); });
    return () => { active = false; };
  }, []);
  return { catalog: snapshot?.catalog || EMPTY, properties: snapshot?.properties || NONE, ready: Boolean(snapshot) };
}
