import type { Property } from "../../types";
import { formatArea, formatMoney } from "../../utils/format";
import { areaLabel } from "./needParams";
import { fold } from "./parseNeed";
import type { Catalog, Need } from "./parseNeed";

export interface Match { label: string; result: "yes" | "no" | "unknown"; note: string }

const compare = (label: string, known: boolean, ok: boolean, actual: string): Match => ({
  label,
  result: !known ? "unknown" : ok ? "yes" : "no",
  note: !known ? "tin chưa ghi" : ok ? "khớp" : actual,
});

/** Hai tiêu chí API không lọc được, nên phải đối chiếu trên từng tin. */
export function matchExtras(property: Property, need: Need): Match[] {
  const matches: Match[] = [];
  const area = areaLabel(need);
  if (area) {
    const value = property.area || 0;
    const ok = (!need.minArea || value >= need.minArea) && (!need.maxArea || value <= need.maxArea);
    matches.push(compare(`Diện tích ${area}`, value > 0, ok, `tin này ${formatArea(value)}`));
  }
  if (need.legal) {
    const wanted = need.legal[0].toUpperCase() + need.legal.slice(1);
    matches.push(compare(wanted, Boolean(property.legal), fold(property.legal || "").includes(fold(need.legal)), `tin ghi “${property.legal}”`));
  }
  return matches;
}

export function matchNeed(property: Property, need: Need, catalog: Catalog): Match[] {
  const matches: Match[] = [];
  if (need.typeId) {
    matches.push(compare(need.typeId === "2" ? "Thuê" : "Mua", Boolean(property.typeId), String(property.typeId) === need.typeId,
      property.typeId === 2 ? "tin này cho thuê" : "tin này bán"));
  }
  const place = property.addressDetail || property.address || "";
  if (need.districtId) {
    matches.push(compare(catalog.districts.find((item) => item.id === need.districtId)?.name || "Khu vực", Boolean(property.districtId),
      property.districtId === need.districtId, "tin này ở khu vực khác"));
  } else if (need.address) {
    matches.push(compare(need.address, Boolean(place), fold(place).includes(fold(need.address)), "tin này ở khu vực khác"));
  }
  if (need.categoryId) {
    matches.push(compare(catalog.categories.find((item) => item.id === need.categoryId)?.name || "Phân khúc", Boolean(property.categoryId),
      property.categoryId === need.categoryId, `tin này là ${property.categoryName?.toLowerCase() || "phân khúc khác"}`));
  }
  if (need.bedroomCount) {
    matches.push(compare(`${need.bedroomCount} phòng ngủ`, Boolean(property.bedroomCount), property.bedroomCount === need.bedroomCount,
      `tin này ${property.bedroomCount} phòng`));
  }
  const price = property.price || 0;
  if (need.toPrice) matches.push(compare(`Đến ${formatMoney(need.toPrice)}`, price > 0, price <= need.toPrice, `tin này ${formatMoney(price)}, cao hơn`));
  if (need.fromPrice) matches.push(compare(`Từ ${formatMoney(need.fromPrice)}`, price > 0, price >= need.fromPrice, `tin này ${formatMoney(price)}, thấp hơn`));
  return [...matches, ...matchExtras(property, need)];
}
