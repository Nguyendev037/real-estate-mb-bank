import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";
import { HouseArt } from "../house/HouseArt";
import type { HouseShape } from "../house/HouseArt";

/** Ảnh của tin. Thiếu ảnh hoặc ảnh hỏng thì nói rõ; có `art` thì vẽ hình theo loại nhà, không thay bằng ảnh căn khác. */
export function PropertyImage({ src, art, ...props }: ImgHTMLAttributes<HTMLImageElement> & { art?: HouseShape }) {
  const [broken, setBroken] = useState<string>();
  if (!src || broken === src) {
    return (
      <span className={art ? "image-missing has-art" : "image-missing"}>
        {art ? <HouseArt shape={art} /> : <ImageOff aria-hidden="true" />}
        <span>{src ? "Ảnh không tải được" : "Chưa có ảnh"}</span>
      </span>
    );
  }
  return <img decoding="async" {...props} src={src} onError={() => setBroken(src)} />;
}
