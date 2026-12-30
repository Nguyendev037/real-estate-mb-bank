import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";

/** Ảnh của tin. Thiếu ảnh hoặc ảnh hỏng thì nói rõ, không thay bằng ảnh của căn nhà khác. */
export function PropertyImage({ src, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [broken, setBroken] = useState<string>();
  if (!src || broken === src) {
    return <span className="image-missing"><ImageOff aria-hidden="true" /><span>{src ? "Ảnh không tải được" : "Chưa có ảnh"}</span></span>;
  }
  return <img decoding="async" {...props} src={src} onError={() => setBroken(src)} />;
}
