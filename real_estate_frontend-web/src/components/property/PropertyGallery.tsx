import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { Property } from "../../types";
import { getPropertyImages } from "../../services/images/propertyImages";
import { prefetchImage } from "../../services/images/imagePrefetch";
import { PropertyImage } from "./PropertyImage";

export function PropertyGallery({ property }: { property: Property }) {
  const images = getPropertyImages(property);
  const [active, setActive] = useState<number>();
  if (!images.length) {
    return <div className="gallery-empty"><Images aria-hidden="true" /><p>Người đăng chưa thêm ảnh</p></div>;
  }
  const side = images.slice(1, 3);
  return (
    <div className={`gallery has-${1 + side.length}`}>
      <button type="button" className="gallery-main" onClick={() => setActive(0)} aria-label={images.length > 1 ? `Xem ${images.length} ảnh` : "Xem ảnh lớn"}>
        <PropertyImage src={images[0]} alt={`Ảnh chính của tin ${property.title}`} loading="eager" fetchPriority="high" />
      </button>
      {side.map((src, index) => (
        <button type="button" className="gallery-side" key={src} onClick={() => setActive(index + 1)} aria-label={`Xem ảnh ${index + 2}`}>
          <PropertyImage src={src} alt="" loading="lazy" />
        </button>
      ))}
      {images.length > 1 && (
        <button type="button" className="button button-secondary button-small gallery-open" onClick={() => setActive(0)}>
          <Images aria-hidden="true" /> Xem {images.length} ảnh
        </button>
      )}
      {active !== undefined && <Lightbox images={images} title={property.title} start={active} onClose={() => setActive(undefined)} />}
    </div>
  );
}

function Lightbox({ images, title, start, onClose }: { images: string[]; title: string; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(start);
  const many = images.length > 1;
  const move = (step: number) => setIndex((current) => (current + step + images.length) % images.length);

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    if (images.length > 1) prefetchImage(images[(index + 1) % images.length]);
  }, [images, index]);

  return (
    <dialog ref={dialog} className="lightbox" aria-label={`Ảnh của tin ${title}`} onClose={onClose}
      onKeyDown={(event) => {
        if (!many) return;
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
      onPointerDown={(event) => { swipe.current = event.pointerType === "mouse" ? undefined : event.clientX; }}
      onPointerUp={(event) => {
        const distance = swipe.current === undefined ? 0 : event.clientX - swipe.current;
        swipe.current = undefined;
        if (many && Math.abs(distance) > 48) move(distance < 0 ? 1 : -1);
      }}>
      <header>
        <p aria-live="polite">{index + 1}/{images.length}</p>
        <button type="button" className="icon-button" aria-label="Đóng trình xem ảnh" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
      </header>
      <PropertyImage key={images[index]} src={images[index]} alt={`Ảnh ${index + 1} của tin ${title}`} loading="eager" draggable={false} />
      {many && (
        <nav aria-label="Chuyển ảnh">
          <button type="button" className="icon-button" aria-label="Ảnh trước" onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label="Ảnh sau" onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button>
        </nav>
      )}
    </dialog>
  );
}
