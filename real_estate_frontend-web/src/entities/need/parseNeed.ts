export interface CatalogItem { id: number; name: string; count: number }
export interface Catalog { districts: CatalogItem[]; categories: CatalogItem[] }
export interface Need {
  typeId?: "1" | "2";
  districtId?: number;
  address?: string;      // khu vực nhận ra được nhưng chưa có trong catalog
  categoryId?: number;
  bedroomCount?: number;
  fromPrice?: number;
  toPrice?: number;
  minArea?: number;      // API chưa lọc được khoảng diện tích, chỉ dùng để đối chiếu
  maxArea?: number;
  legal?: string;        // chỉ dùng để đối chiếu
}
export interface ParsedNeed { need: Need; marks: [number, number][]; rest: string }

/** Bỏ dấu từng ký tự nên giữ nguyên độ dài: vị trí khớp dùng thẳng cho câu gốc. */
export const fold = (text: string) =>
  [...text.normalize("NFC")].map((c) => (c === "đ" || c === "Đ" ? "d" : c.normalize("NFD")[0].toLowerCase())).join("");

const NUM = String.raw`\d+(?:[.,]\d+)?`;
const MONEY = new RegExp(String.raw`(?:(${NUM})\s*(ty|ti|trieu|tr)?\s*(?:-|den|toi)\s*)?(${NUM})\s*(ty|ti|trieu|tr)\b(?:\s*(\d{1,3})\s*(?:trieu|tr)\b)?`, "g");
/** Số tiền gõ đủ chữ số: "3.500.000.000", "15000000". Bỏ qua số điện thoại bắt đầu bằng 0. */
const DIGITS = /(?<![\d.,])[1-9]\d{0,2}(?:[.,]\d{3}){2,}(?!\d)|(?<![\d.,])[1-9]\d{6,}(?!\d)/g;
const AREA = new RegExp(String.raw`(?:(${NUM})\s*(?:-|den|toi)\s*)?(${NUM})\s*m(?:2|²)(?![a-z0-9])`, "g");
const AT_LEAST = /(?:^|\s)(?:tu|tren|hon|toi thieu|it nhat)\s*$/;
const AT_MOST = /(?:^|\s)(?:duoi|toi da|khong qua|den|toi|tam|khoang)\s*$/;
const PLACES = ["Thủ Đức", "Bình Thạnh", "Tân Bình", "Tân Phú", "Phú Nhuận", "Gò Vấp", "Bình Tân", "Bình Chánh", "Hóc Môn", "Củ Chi", "Nhà Bè", "Cần Giờ"];
const DISTRICT = new RegExp(String.raw`\b(?:quan\s*|q\.?\s*)(\d{1,2})\b|\b(?:(?:quan|huyen|tp\.?|thanh pho)\s+)?(${PLACES.map(fold).join("|")})\b`, "g");
const BEDROOMS = /\b(\d{1,2})\s*(?:phong ngu|pn)\b/g;
const LEGAL = /\b(?:so hong(?: rieng)?|so do|hop dong mua ban)\b/g;
const FILLER = new Set("tin ban toi minh em anh chi can muon tim kiem mot can nha o tai co voi gia khu vuc va cho la nao the thi nhung cac hay giup de duoc ngan sach dien tich".split(" "));

const value = (raw: string) => Number(raw.replace(",", "."));
/** "2.000 m²" và "1.500 triệu" là hàng nghìn; "2.500 tỷ" thì hiểu là 2,5 tỷ. */
const grouped = (raw: string) => (/^\d{1,3}[.,]\d{3}$/.test(raw) ? Number(raw.replace(/[.,]/, "")) : value(raw));
const money = (raw: string, unit: string) => Math.round(unit === "ty" || unit === "ti" ? value(raw) * 1e9 : grouped(raw) * 1e6);

/** Cách gọi thường ngày của từng loại nhà. Tên trong dữ liệu có thể dài hơn, như "Căn hộ chung cư". */
const ALIASES: [RegExp, string[]][] = [
  [/can ho/, ["căn hộ chung cư", "căn hộ", "chung cư"]],
  [/biet thu/, ["biệt thự", "villa"]],
  [/^dat/, ["đất nền", "đất"]],
];
const categoryNames = (name: string) => {
  const aliases = ALIASES.find(([pattern]) => pattern.test(fold(name)))?.[1] ?? [];
  return [...new Set([name.normalize("NFC").toLowerCase(), ...aliases])].sort((a, b) => b.length - a.length);
};

export function parseNeed(input: string, catalog: Catalog): ParsedNeed {
  const text = input.normalize("NFC");
  const flat = fold(text);
  const need: Need = {};
  const marks: [number, number][] = [];
  const mark = (start: number, end: number) => { marks.push([start, end]); };
  /** Kéo nét gạch ra cả từ đứng trước như "dưới", "từ". */
  const withLead = (start: number) => {
    const lead = AT_LEAST.exec(flat.slice(0, start)) ?? AT_MOST.exec(flat.slice(0, start));
    return lead ? start - lead[0].trimStart().length : start;
  };

  for (const m of flat.matchAll(LEGAL)) { need.legal = text.slice(m.index, m.index + m[0].length); mark(m.index, m.index + m[0].length); }
  // "bán" phải so trên chữ có dấu để không bắt nhầm "ban công", "bàn".
  for (const m of text.toLowerCase().matchAll(/(?<!\p{L})(cho thuê|thuê|mua|bán)(?!\p{L})/gu)) {
    if (marks.some(([a, b]) => m.index >= a && m.index < b)) continue;
    need.typeId = m[1].includes("thuê") ? "2" : "1";
    mark(m.index, m.index + m[0].length);
  }
  const price = (start: number, length: number, amount: number, from?: number) => {
    delete need.fromPrice; delete need.toPrice;
    if (from) { need.fromPrice = from; need.toPrice = amount; }
    else if (AT_LEAST.test(flat.slice(0, start))) need.fromPrice = amount;
    else need.toPrice = amount;
    mark(withLead(start), start + length);
  };
  for (const m of flat.matchAll(DIGITS)) price(m.index, m[0].length, Number(m[0].replace(/[.,]/g, "")));
  for (const m of flat.matchAll(MONEY)) {
    const amount = money(m[3], m[4]) + (m[5] ? Number(m[5]) * 1e6 : 0);
    price(m.index, m[0].length, amount, m[1] ? money(m[1], m[2] || m[4]) : undefined);
  }
  for (const m of flat.matchAll(AREA)) {
    delete need.minArea; delete need.maxArea;
    if (m[1]) { need.minArea = grouped(m[1]); need.maxArea = grouped(m[2]); }
    else if (AT_MOST.test(flat.slice(0, m.index))) need.maxArea = grouped(m[2]);
    else need.minArea = grouped(m[2]);
    mark(withLead(m.index), m.index + m[0].length);
  }
  for (const m of flat.matchAll(BEDROOMS)) { need.bedroomCount = Number(m[1]); mark(m.index, m.index + m[0].length); }
  for (const m of flat.matchAll(DISTRICT)) {
    const key = m[1] ? `quan ${Number(m[1])}` : m[2];
    const known = catalog.districts.find((d) => fold(d.name).replace(/^(?:quan|huyen|tp\.?|thanh pho)\s+(?=\D)/, "") === key);
    delete need.districtId; delete need.address;
    if (known) need.districtId = known.id;
    else need.address = m[1] ? `Quận ${Number(m[1])}` : PLACES.find((place) => fold(place) === m[2]);
    mark(m.index, m.index + m[0].length);
  }
  for (const c of catalog.categories) {
    // Tên dài xét trước để "căn hộ chung cư" được gạch trọn cụm.
    for (const name of categoryNames(c.name)) {
      const found = [...flat.matchAll(new RegExp(String.raw`\b${fold(name).replace(/[^a-z0-9 ]/g, "")}\b`, "g"))].find((m) => {
        // Gõ có dấu thì phải đúng dấu: "đặt" không phải "đất". Gõ không dấu thì chấp nhận.
        const typed = text.slice(m.index, m.index + m[0].length).toLowerCase();
        return typed === name || typed === m[0];
      });
      if (!found) continue;
      need.categoryId = c.id;
      mark(found.index, found.index + found[0].length);
      break;
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  const gaps: string[] = [];
  let from = 0;
  for (const [a, b] of [...marks, [text.length, text.length] as [number, number]]) { if (a > from) gaps.push(text.slice(from, a)); from = Math.max(from, b); }
  const rest = gaps.flatMap((g) => g.split(/[,.;!?]/)).map((g) => g.trim())
    .filter((g) => fold(g).split(/\s+/).some((w) => w && !FILLER.has(w))).join(", ");
  return { need, marks, rest };
}
