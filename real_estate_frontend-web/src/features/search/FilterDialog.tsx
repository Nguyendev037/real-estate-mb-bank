import { useEffect, useState } from "react";
import { Dialog } from "../../components/ui/Dialog";
import { apiParams, readMoney } from "../../entities/need/needParams";
import type { Catalog } from "../../entities/need/parseNeed";
import { propertyApi } from "../../services/api/property/propertyApi";
import { formatMoney } from "../../utils/format";

const FIELDS = ["typeId", "districtId", "categoryId", "bedroomCount", "bathroomCount"] as const;
type Draft = Record<(typeof FIELDS)[number] | "fromPrice" | "toPrice", string>;

const moneyText = (value: string | null) => (value ? formatMoney(Number(value)) : "");

function toDraft(params: URLSearchParams): Draft {
  return {
    ...(Object.fromEntries(FIELDS.map((key) => [key, params.get(key) || ""])) as Record<(typeof FIELDS)[number], string>),
    fromPrice: moneyText(params.get("fromPrice")),
    toPrice: moneyText(params.get("toPrice")),
  };
}

function toParams(draft: Draft, current: URLSearchParams) {
  const next = new URLSearchParams(current);
  const put = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key));
  FIELDS.forEach((key) => put(key, draft[key]));
  put("fromPrice", String(readMoney(draft.fromPrice) || ""));
  put("toPrice", String(readMoney(draft.toPrice) || ""));
  // Chọn quận từ danh sách thì bỏ phần khu vực gõ bằng chữ.
  if (draft.districtId) next.delete("address");
  next.delete("page");
  return next;
}

export function FilterDialog({ open, onClose, params, catalog, onApply }: {
  open: boolean;
  onClose: () => void;
  params: URLSearchParams;
  catalog: Catalog;
  onApply: (params: URLSearchParams) => void;
}) {
  const phone = window.matchMedia("(max-width: 767px)").matches;
  return (
    <Dialog open={open} onClose={onClose} title="Bộ lọc" side={phone ? "bottom" : "right"}>
      <FilterForm params={params} catalog={catalog} onApply={onApply} />
    </Dialog>
  );
}

function FilterForm({ params, catalog, onApply }: { params: URLSearchParams; catalog: Catalog; onApply: (params: URLSearchParams) => void }) {
  const [draft, setDraft] = useState(() => toDraft(params));
  const [total, setTotal] = useState<number>();
  const next = toParams(draft, params);
  const query = apiParams(next, 1, 1).toString();
  const unreadable = (["fromPrice", "toPrice"] as const).filter((key) => draft[key].trim() && !readMoney(draft[key]));
  const from = readMoney(draft.fromPrice) || 0;
  const to = readMoney(draft.toPrice) || 0;
  const reversed = Boolean(from && to && from > to);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      propertyApi.list(new URLSearchParams(query))
        .then((page) => { if (active) setTotal(page.totalItems); })
        .catch(() => { if (active) setTotal(undefined); });
    }, 300);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query]);

  const set = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const priceHelp = (key: "fromPrice" | "toPrice") => {
    if (unreadable.includes(key)) return "Chưa đọc được. Hãy gõ như “3 tỷ” hoặc “15 triệu”.";
    const value = readMoney(draft[key]);
    return value ? `= ${value.toLocaleString("vi-VN")} đ` : "Ví dụ: 3 tỷ, 15 triệu";
  };

  return (
    <form className="filter-form" onSubmit={(event) => { event.preventDefault(); if (!unreadable.length && !reversed) onApply(next); }}>
      <fieldset className="field">
        <legend>Nhu cầu</legend>
        <div className="segmented">
          {[["", "Tất cả"], ["1", "Mua"], ["2", "Thuê"]].map(([value, label]) => (
            <button type="button" key={value} aria-pressed={draft.typeId === value} onClick={() => set("typeId", value)}>{label}</button>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>Khu vực</span>
        <select value={draft.districtId} onChange={(event) => set("districtId", event.target.value)}>
          <option value="">Mọi khu vực</option>
          {catalog.districts.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.count} tin)</option>)}
        </select>
      </label>
      <label className="field">
        <span>Phân khúc</span>
        <select value={draft.categoryId} onChange={(event) => set("categoryId", event.target.value)}>
          <option value="">Mọi phân khúc</option>
          {catalog.categories.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.count} tin)</option>)}
        </select>
      </label>
      <div className="filter-pair">
        {(["fromPrice", "toPrice"] as const).map((key) => (
          <label className="field" key={key}>
            <span>{key === "fromPrice" ? "Giá từ" : "Giá đến"}</span>
            <input value={draft[key]} onChange={(event) => set(key, event.target.value)} autoComplete="off"
              aria-invalid={unreadable.includes(key) || undefined} aria-describedby={`${key}-help`} />
            <small className="field-hint" id={`${key}-help`}>{priceHelp(key)}</small>
          </label>
        ))}
      </div>
      {reversed && <p className="form-error" role="alert">Giá từ đang cao hơn giá đến.</p>}
      <div className="filter-pair">
        {(["bedroomCount", "bathroomCount"] as const).map((key) => (
          <label className="field" key={key}>
            <span>{key === "bedroomCount" ? "Phòng ngủ" : "Phòng tắm"}</span>
            <select value={draft[key]} onChange={(event) => set(key, event.target.value)}>
              <option value="">Bất kỳ</option>
              {[1, 2, 3, 4, 5].map((count) => <option key={count} value={count}>Đúng {count}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="filter-actions">
        <button type="submit" className="button button-primary">
          {total === undefined ? "Áp dụng" : total ? `Xem ${total} tin` : "Không có tin khớp"}
        </button>
        <button type="button" className="text-link" onClick={() => setDraft(toDraft(new URLSearchParams()))}>Xóa hết</button>
      </div>
    </form>
  );
}
