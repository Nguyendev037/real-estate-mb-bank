import { useState } from "react";

/** Chữ cái đầu của tên gọi (từ cuối trong tên Việt), dùng khi chưa có ảnh hoặc ảnh lỗi. */
const initial = (name?: string) => (name?.trim().split(/\s+/).at(-1)?.[0] || "?").toLocaleUpperCase("vi");

export function Avatar({ src, name, size = 40 }: { src?: string; name?: string; size?: number }) {
  const [failed, setFailed] = useState<string>();
  return (
    <span className="person-avatar" style={{ width: size, height: size, fontSize: size >= 44 ? "var(--fs-xl)" : size >= 36 ? "var(--fs-md)" : "var(--fs-sm)" }} aria-hidden="true">
      {src && src !== failed
        ? <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(src)} />
        : initial(name)}
    </span>
  );
}
