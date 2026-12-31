export type Tone = "ok" | "warn" | "danger" | "info" | "neutral";

const number = (value: number, digits: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: digits });

export function formatMoney(value?: number) {
  if (!value) return "Liên hệ";
  if (value >= 1_000_000_000) return `${number(value / 1_000_000_000, 2)} tỷ`;
  if (value >= 1_000_000) return `${number(value / 1_000_000, 1)} triệu`;
  return `${number(value, 0)} đ`;
}

/** Tin thuê trong dữ liệu gốc đều ghi giá theo tháng, form đăng tin cũng hỏi giá mỗi tháng. */
export const isMonthly = (property: { typeId?: number; price?: number }) => property.typeId === 2 && Boolean(property.price);

export const formatPrice = (property: { typeId?: number; price?: number }) =>
  `${formatMoney(property.price)}${isMonthly(property) ? "/tháng" : ""}`;

export function formatArea(value?: number) {
  return value ? `${number(value, 2)} m²` : undefined;
}

export const receivedMessage =
  "Hệ thống đã tiếp nhận bài đăng của bạn. Bài đăng đang chờ nhân viên xét duyệt và chưa được công khai. Thông báo sẽ được gửi tới email đăng ký.";

const statuses: Record<string, { label: string; tone: Tone }> = {
  "Chờ duyệt": { label: "Chờ duyệt", tone: "warn" },
  "Đang mở bán": { label: "Đang hiển thị", tone: "ok" },
  "Từ chối": { label: "Bị từ chối", tone: "danger" },
  "Đã xóa": { label: "Đã xóa", tone: "neutral" },
};

export const statusLabel = (status?: string) => statuses[status || ""]?.label || "Chưa rõ";
export const statusTone = (status?: string): Tone => statuses[status || ""]?.tone || "neutral";

function toDate(value?: string | number) {
  if (value === undefined || value === null) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function formatDay(value?: string | number) {
  return toDate(value)?.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) ?? "Chưa có ngày";
}

export function formatDate(value?: string | number) {
  const date = toDate(value);
  return date ? `${formatDay(value)}, ${date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}` : "Chưa có ngày";
}

/** Backend ghép "số nhà, phường, quận, tỉnh" kể cả khi thiếu phần đầu, nên bỏ các phần trống. */
export const formatPlace = (property: { addressDetail?: string; address?: string }) =>
  (property.addressDetail || property.address || "").split(",").map((part) => part.trim()).filter(Boolean).join(", ");
