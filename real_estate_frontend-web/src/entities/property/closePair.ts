import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";

/** Hai tin bán cùng phân khúc, giá gần nhau: đúng tình huống người mua phải cân nhắc. */
export function closePair(properties: Property[]) {
  const sorted = properties.filter((property) => property.typeId === 1 && property.price && property.area && property.bedroomCount).sort((a, b) => a.price! - b.price!);
  let best: Property[] | undefined;
  let gap = Infinity;
  sorted.forEach((first, index) => {
    const second = sorted.slice(index + 1).find((item) => item.categoryId === first.categoryId && item.districtId !== first.districtId && item.area !== first.area
      && (!getPropertyImages(item)[0] || getPropertyImages(item)[0] !== getPropertyImages(first)[0]));
    const distance = second ? second.price! / first.price! : Infinity;
    if (second && distance < gap) { gap = distance; best = [first, second]; }
  });
  return best;
}
