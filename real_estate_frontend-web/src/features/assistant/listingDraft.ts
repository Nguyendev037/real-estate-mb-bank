import type { PropertyOptions } from "../../services/api/seller/sellerApi";

const KEY = "real-estate-web-listing-draft";
export const DRAFT_READY = "listing-draft-ready";
const TEXT = ["title", "price", "area", "address", "description", "bedroomCount", "bathroomCount", "floorCount", "direction", "legal"];

const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();

/** Bản nháp trợ lý soạn. Chỉ nhận đúng các ô có trong form đăng tin. */
export function saveListingDraft(payload: Record<string, unknown>) {
  const draft = Object.fromEntries([...TEXT, "type", "category"].flatMap((key) => {
    const value = payload[key];
    return typeof value === "string" || typeof value === "number" ? [[key, String(value).slice(0, 4000)]] : [];
  }));
  sessionStorage.setItem(KEY, JSON.stringify(draft));
  window.dispatchEvent(new Event(DRAFT_READY));
}

export function readListingDraft(): Record<string, string> {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, string> : {};
  } catch {
    return {};
  }
}

export const clearListingDraft = () => sessionStorage.removeItem(KEY);
window.addEventListener("session-cleared", clearListingDraft);

export const draftText = (draft: Record<string, string>) => Object.fromEntries(TEXT.flatMap((key) => (draft[key] ? [[key, draft[key]]] : [])));

/** Trợ lý nói bằng tên ("rent", "Căn hộ"), form cần mã trong danh mục. Không khớp thì để người dùng tự chọn. */
export function draftChoices(draft: Record<string, string>, options: PropertyOptions) {
  const type = draft.type && options.types.find((item) => /\bthue\b/.test(fold(item.name)) === (draft.type === "rent"));
  const wanted = fold(draft.category ?? "");
  const category = wanted && (options.categories.find((item) => fold(item.name) === wanted) ?? options.categories.find((item) => fold(item.name).startsWith(`${wanted} `)));
  return { ...(type && { typeId: String(type.id) }), ...(category && { categoryId: String(category.id) }) };
}
