import type { Property } from "../../types";
import type { FilterKey } from "./needParams";
import { fold } from "./parseNeed";

/** Lọc tại chỗ theo cùng tiêu chí với API, để ghi số tin cạnh từng lựa chọn. Bỏ qua các tiêu chí trong `except`. */
export function countable(properties: Property[], params: URLSearchParams, except: FilterKey[] = []) {
  const get = (key: FilterKey) => (except.includes(key) ? "" : params.get(key) || "");
  const same = (key: "typeId" | "districtId" | "categoryId" | "bedroomCount" | "bathroomCount", property: Property) => !get(key) || String(property[key]) === get(key);
  const from = Number(get("fromPrice")) || 0;
  const to = Number(get("toPrice")) || Infinity;
  const address = fold(get("address"));
  const title = fold(get("title"));
  return properties.filter((property) =>
    same("typeId", property) && same("districtId", property) && same("categoryId", property) && same("bedroomCount", property) && same("bathroomCount", property)
    && (!from || (property.price || 0) >= from) && (to === Infinity || ((property.price || 0) > 0 && property.price! <= to))
    && (!address || fold(property.addressDetail || property.address || "").includes(address))
    && (!title || fold(property.title || "").includes(title)));
}

export function tally<K>(properties: Property[], key: (property: Property) => K | undefined) {
  const counts = new Map<K, number>();
  properties.forEach((property) => {
    const value = key(property);
    if (value !== undefined) counts.set(value, (counts.get(value) || 0) + 1);
  });
  return counts;
}
