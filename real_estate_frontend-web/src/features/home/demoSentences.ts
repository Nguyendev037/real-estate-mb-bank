import { districtName } from "../../entities/need/useCatalog";
import type { Property } from "../../types";

const TY = 1_000_000_000;
const TRIEU = 1_000_000;

/** Làm tròn lên một mức người ta hay nói: "dưới 5 tỷ", "dưới 15 triệu". */
function ceiling(price: number) {
  if (price >= TY) return `${Math.ceil((price * 1.02) / TY)} tỷ`;
  const step = price < 20 * TRIEU ? 1 : 5;
  return `${Math.ceil((price * 1.02) / TRIEU / step) * step} triệu`;
}

/** Câu mẫu dựng từ tin đang hiển thị, nên câu nào cũng có ít nhất một nhà khớp. */
export function demoSentences(properties: Property[], count = 4) {
  const sentences: string[] = [];
  // Phần lớn người vào trang tìm chỗ ở, nên tin có phòng ngủ đứng trước đất và văn phòng.
  const homesFirst = [...properties].sort((a, b) => Number(Boolean(b.bedroomCount)) - Number(Boolean(a.bedroomCount)));
  const used = new Set<string>();
  for (const wanted of [2, 1, 2, 1]) {
    const property = homesFirst.find((item) => {
      const district = districtName(item);
      return item.typeId === wanted && item.price && item.price < 60 * TY && district && item.categoryName
        && !used.has(district) && !used.has(`${wanted}${item.categoryName}`);
    });
    const district = property && districtName(property);
    if (!property || !district) continue;
    used.add(district).add(`${wanted}${property.categoryName}`);
    const rooms = property.bedroomCount ? ` ${property.bedroomCount} phòng ngủ` : "";
    sentences.push(`${wanted === 2 ? "Thuê" : "Mua"} ${property.categoryName!.toLowerCase()}${rooms} ở ${district}, dưới ${ceiling(property.price!)}`);
  }
  return sentences.slice(0, count);
}
