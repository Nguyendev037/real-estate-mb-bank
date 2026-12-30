import { useEffect, useState } from "react";
import { propertyApi } from "../../services/api/property/propertyApi";
import type { Property } from "../../types";
import type { Catalog, CatalogItem } from "./parseNeed";

const EMPTY: Catalog = { districts: [], categories: [] };
let cached: Catalog | undefined;
let pending: Promise<Catalog> | undefined;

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
    .then((page) => (cached = build(page.content)))
    .finally(() => { pending = undefined; });
  return pending;
}

/** Quận và phân khúc đang có tin, dùng chung cho cả phiên. */
export function useCatalog() {
  const [catalog, setCatalog] = useState(cached);
  useEffect(() => {
    if (cached) return;
    let active = true;
    load().then((next) => { if (active) setCatalog(next); }).catch(() => { if (active) setCatalog(EMPTY); });
    return () => { active = false; };
  }, []);
  return { catalog: catalog || EMPTY, ready: Boolean(catalog) };
}
