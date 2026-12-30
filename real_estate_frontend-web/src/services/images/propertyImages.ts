import type { Property } from "../../types";

/** Ảnh thật của tin; mảng rỗng khi người đăng chưa thêm ảnh. */
export function getPropertyImages(property: Property): string[] {
  const images = property.images?.filter((url) => Boolean(url?.trim())) ?? [];
  return images.length || !property.image ? images : [property.image];
}
