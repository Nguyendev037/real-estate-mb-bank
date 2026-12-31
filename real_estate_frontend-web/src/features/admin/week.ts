/** Ngày dạng "2026-12-31", tính theo UTC để không lệch múi giờ máy người dùng. */
const parse = (day: string) => new Date(`${day}T00:00:00Z`);

export function shiftDays(day: string, amount: number) {
  const date = parse(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** "2026-12-31" thành "31/12". */
export const shortDay = (day: string) => day.split("-").slice(1).reverse().join("/");
