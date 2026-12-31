const MINUTE = 60_000;

/** "35 phút", "7 giờ", "2 ngày": đủ để biết tin nào chờ lâu. */
export function waitingFor(value?: string | number) {
  const since = value === undefined ? Number.NaN : new Date(value).getTime();
  if (Number.isNaN(since)) return "chưa rõ";
  const minutes = Math.max(1, Math.floor((Date.now() - since) / MINUTE));
  if (minutes < 60) return `${minutes} phút`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} giờ`;
  return `${Math.floor(minutes / 60 / 24)} ngày`;
}

export const waitedOverADay = (value?: string | number) => value !== undefined && Date.now() - new Date(value).getTime() > 24 * 60 * MINUTE;
