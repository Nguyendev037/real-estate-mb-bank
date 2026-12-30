import { formatMoney } from "../../utils/format";
import type { Catalog, Need, ParsedNeed } from "./parseNeed";

/** Tham số API hiểu được. `q` chỉ dành cho giao diện, không gửi lên API. */
const API_KEYS = ["typeId", "districtId", "address", "categoryId", "bedroomCount", "bathroomCount", "fromPrice", "toPrice", "title"] as const;
export type FilterKey = (typeof API_KEYS)[number];

export interface Filter { keys: FilterKey[]; label: string }

export function apiParams(params: URLSearchParams, limit: number, page = Number(params.get("page")) || 1) {
  const next = new URLSearchParams({ page: String(page), limit: String(limit) });
  API_KEYS.forEach((key) => {
    const value = params.get(key);
    if (value) next.set(key, value);
  });
  return next;
}

export function searchPath({ need, rest }: Pick<ParsedNeed, "need" | "rest">, sentence: string) {
  const params = new URLSearchParams();
  if (sentence.trim()) params.set("q", sentence.trim());
  if (need.typeId) params.set("typeId", need.typeId);
  if (need.districtId) params.set("districtId", String(need.districtId));
  if (need.address) params.set("address", need.address);
  if (need.categoryId) params.set("categoryId", String(need.categoryId));
  if (need.bedroomCount) params.set("bedroomCount", String(need.bedroomCount));
  if (need.fromPrice) params.set("fromPrice", String(need.fromPrice));
  if (need.toPrice) params.set("toPrice", String(need.toPrice));
  // Không nhận ra tiêu chí nào thì tìm câu đó trong tiêu đề tin.
  if (!Object.keys(need).length && rest) params.set("title", rest);
  return `/properties${params.size ? `?${params}` : ""}`;
}

function priceLabel(from: number, to: number) {
  if (from && to) return `${formatMoney(from)} đến ${formatMoney(to)}`;
  return from ? `từ ${formatMoney(from)}` : `đến ${formatMoney(to)}`;
}

export function activeFilters(params: URLSearchParams, catalog: Catalog): Filter[] {
  const get = (key: FilterKey) => params.get(key) || "";
  const filters: Filter[] = [];
  if (get("typeId")) filters.push({ keys: ["typeId"], label: get("typeId") === "2" ? "Thuê" : "Mua" });
  if (get("categoryId")) {
    filters.push({ keys: ["categoryId"], label: catalog.categories.find((item) => String(item.id) === get("categoryId"))?.name || "Phân khúc đã chọn" });
  }
  if (get("districtId")) {
    filters.push({ keys: ["districtId"], label: catalog.districts.find((item) => String(item.id) === get("districtId"))?.name || "Khu vực đã chọn" });
  }
  if (get("address")) filters.push({ keys: ["address"], label: get("address") });
  if (get("bedroomCount")) filters.push({ keys: ["bedroomCount"], label: `${get("bedroomCount")} phòng ngủ` });
  if (get("bathroomCount")) filters.push({ keys: ["bathroomCount"], label: `${get("bathroomCount")} phòng tắm` });
  const from = Number(get("fromPrice")) || 0;
  const to = Number(get("toPrice")) || 0;
  if (from || to) filters.push({ keys: ["fromPrice", "toPrice"], label: priceLabel(from, to) });
  if (get("title")) filters.push({ keys: ["title"], label: `Tiêu đề có “${get("title")}”` });
  return filters;
}

/** "Mua căn hộ ở Quận 7, 2 phòng ngủ, đến 5 tỷ": đọc được và phân tích lại ra đúng tiêu chí cũ. */
export function describeFilters(filters: Filter[]) {
  const take = (...keys: FilterKey[]) => filters.filter((filter) => keys.includes(filter.keys[0])).map((filter) => filter.label);
  const [type] = take("typeId");
  const [category] = take("categoryId");
  const places = take("districtId", "address");
  const subject = [type, type ? category?.toLowerCase() : category].filter(Boolean).join(" ");
  const place = places.length ? `${subject || "Tin"} ở ${places.join(", ")}` : subject;
  const others = filters.filter((filter) => !["typeId", "categoryId", "districtId", "address"].includes(filter.keys[0])).map((filter) => filter.label);
  return [place, ...others].filter(Boolean).join(", ");
}

export function areaLabel({ minArea, maxArea }: Need) {
  if (minArea && maxArea) return `${minArea} đến ${maxArea} m²`;
  if (minArea) return `từ ${minArea} m²`;
  return maxArea ? `đến ${maxArea} m²` : undefined;
}

/** "3 tỷ", "15 triệu", "3500000000" → số đồng. Trả về undefined khi không đọc được. */
export function readMoney(text: string) {
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*(tỷ|tỉ|ty|ti|triệu|trieu|tr)?\s*$/i.exec(text.normalize("NFC"));
  if (!match) {
    const digits = text.replace(/[.,\s đ]/g, "");
    return /^\d+$/.test(digits) ? Number(digits) : undefined;
  }
  const amount = Number(match[1].replace(",", "."));
  const unit = match[2]?.toLowerCase();
  if (!unit) return amount >= 100_000 ? Math.round(amount) : undefined;
  return Math.round(amount * (unit.startsWith("t") && !unit.startsWith("tr") ? 1e9 : 1e6));
}
