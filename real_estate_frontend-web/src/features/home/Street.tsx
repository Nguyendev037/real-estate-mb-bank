import { Skyline } from "./Skyline";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { HouseArt } from "../../components/house/HouseArt";
import { Link } from "../../components/ui/Navigation";
import { districtName } from "../../entities/need/useCatalog";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatArea, formatPrice } from "../../utils/format";

const MAX_HOUSES = 80;
const MAX_FLAGS = 10;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function groupByDistrict(properties: Property[]) {
  const groups = new Map<string, Property[]>();
  properties.slice(0, MAX_HOUSES).forEach((property) => {
    const name = districtName(property) || "Khu vực khác";
    groups.set(name, [...(groups.get(name) || []), property]);
  });
  return [...groups].sort((a, b) => b[1].length - a[1].length);
}

/** Mỗi ngôi nhà là một tin đang hiển thị. `matches` là các tin khớp câu đang gõ. */
export function Street({ properties, matches, playing, onTogglePlay }: {
  properties: Property[];
  matches?: Set<number>;
  playing: boolean;
  onTogglePlay?: () => void;
}) {
  const groups = useMemo(() => groupByDistrict(properties), [properties]);
  const order = useMemo(() => groups.flatMap(([, items]) => items), [groups]);
  const scroller = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState(0);
  const [peek, setPeek] = useState<{ property: Property; x: number; y: number }>();

  const key = matches ? order.filter((item) => matches.has(item.id)).map((item) => item.id).join(",") : "";
  // Chờ câu gõ ổn định rồi mới đi tới khu có nhà sáng đèn đầu tiên.
  useEffect(() => {
    if (!key) return;
    const timer = window.setTimeout(() => {
      const strip = scroller.current;
      const house = strip?.querySelector<HTMLElement>(`[data-id="${key.split(",")[0]}"]`);
      if (!strip || !house) return;
      strip.scrollTo({ left: house.offsetLeft - strip.clientWidth * 0.36, behavior: calm() ? "auto" : "smooth" });
    }, 420);
    return () => window.clearTimeout(timer);
  }, [key]);

  const walk = (direction: 1 | -1) => scroller.current?.scrollBy({ left: direction * scroller.current.clientWidth * 0.7, behavior: calm() ? "auto" : "smooth" });

  function show(property: Property, house: HTMLElement) {
    const strip = scroller.current;
    if (!strip) return;
    const half = 132;
    const centre = house.offsetLeft - strip.scrollLeft + house.offsetWidth / 2;
    setPeek({ property, x: Math.min(strip.clientWidth - half - 8, Math.max(half + 8, centre)), y: house.offsetHeight + 26 });
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(order.length - 1, Math.max(0, cursor + step));
    setCursor(next);
    scroller.current?.querySelector<HTMLElement>(`[data-id="${order[next].id}"]`)?.focus();
  }

  const total = matches?.size;
  const flagged = new Set(key.split(",").slice(0, MAX_FLAGS).map(Number));
  return (
    <div className={`street${matches ? " is-asking" : ""}`}>
      <Skyline />
      <div className="street-bar container">
        <p>{total === undefined ? `${properties.length} tin đang hiển thị trên phố` : total ? <><strong>{total} nhà</strong> sáng đèn</> : "Chưa nhà nào khớp. Thử nới giá hoặc khu vực."}</p>
        <div>
          {onTogglePlay && (
            <button type="button" className="street-button" onClick={onTogglePlay} aria-label={playing ? "Dừng câu mẫu tự chạy" : "Chạy câu mẫu"}>
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
          )}
          <button type="button" className="street-button" onClick={() => walk(-1)} aria-label="Đi ngược phố"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="street-button" onClick={() => walk(1)} aria-label="Đi tiếp phố"><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      <div className="street-strip" data-scroll-x ref={scroller} role="group" aria-label="Phố nhà đang hiển thị, dùng phím mũi tên để đi qua từng nhà"
        onKeyDown={onKeyDown} onPointerLeave={() => setPeek(undefined)} onScroll={() => setPeek(undefined)}>
        {groups.map(([name, items]) => (
          <div className="street-block" key={name}>
            <p className="street-sign"><span>{name}</span></p>
            {items.map((property) => {
              const on = matches?.has(property.id);
              const index = order.indexOf(property);
              return (
                <Link key={property.id} data-id={property.id} to={`/properties/${property.id}`} tabIndex={index === cursor ? 0 : -1}
                  className={`street-house${matches ? (on ? " is-lit" : " is-dark") : ""}`} style={{ "--i": Math.min(index, 24) } as CSSProperties}
                  aria-label={`${property.title}, ${formatPrice(property)}`}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") show(property, event.currentTarget); }}
                  onFocus={(event) => { setCursor(index); show(property, event.currentTarget); }} onBlur={() => setPeek(undefined)}>
                  <HouseArt shape={property} />
                  {on && flagged.has(property.id) && <span className="street-flag">{formatPrice(property)}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
      {peek && (
        <div className="street-peek" style={{ left: peek.x, bottom: peek.y }} aria-hidden="true">
          {getPropertyImages(peek.property)[0] && <img src={getPropertyImages(peek.property)[0]} alt="" />}
          <div>
            <strong>{formatPrice(peek.property)}</strong>
            <p>{peek.property.title}</p>
            <small>{[formatArea(peek.property.area), peek.property.bedroomCount && `${peek.property.bedroomCount} PN`].filter(Boolean).join(" · ")}</small>
          </div>
        </div>
      )}
    </div>
  );
}
