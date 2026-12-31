import type { Property } from "../../types";

export interface ListingCheck { label: string; ok: boolean; detail: string }

const ENOUGH_PHOTOS = 3;
const ENOUGH_DESCRIPTION = 80;

/** Rà những gì đếm được. Ảnh có thật không, giá có đúng không thì người duyệt vẫn phải tự xem. */
export function checkListing(property: Property): ListingCheck[] {
  const photos = property.images?.length ?? 0;
  const description = property.description?.trim().length ?? 0;
  return [
    { label: "Ảnh", ok: photos >= ENOUGH_PHOTOS, detail: photos === 0 ? "Chưa có ảnh nào" : photos < ENOUGH_PHOTOS ? `${photos} ảnh, nên có ít nhất ${ENOUGH_PHOTOS}` : `${photos} ảnh` },
    { label: "Mô tả", ok: description >= ENOUGH_DESCRIPTION, detail: description === 0 ? "Chưa có mô tả" : description < ENOUGH_DESCRIPTION ? `${description} ký tự, còn sơ sài` : `${description} ký tự` },
    { label: "Pháp lý", ok: Boolean(property.legal?.trim()), detail: property.legal?.trim() || "Người đăng chưa ghi" },
    { label: "Địa chỉ", ok: Boolean(property.address?.trim() && property.wardId), detail: property.addressDetail || property.address || "Chưa có địa chỉ" },
    { label: "Liên hệ", ok: Boolean(property.userPhone), detail: property.userPhone || "Người đăng chưa có số điện thoại" },
  ];
}
