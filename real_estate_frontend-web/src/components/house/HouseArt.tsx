import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import { fold } from "../../entities/need/parseNeed";
import type { Property } from "../../types";
import { formatArea } from "../../utils/format";

type Kind = "tube" | "tower" | "villa" | "office" | "lot";
export type HouseShape = Pick<Property, "id" | "categoryName" | "floorCount" | "area">;

const KINDS: [RegExp, Kind][] = [
  [/can ho|chung cu|studio/, "tower"],
  [/biet thu|villa/, "villa"],
  [/van phong|mat bang|shop|kho|toa nha/, "office"],
  [/dat/, "lot"],
];
const kindOf = (name = "") => KINDS.find(([pattern]) => pattern.test(fold(name)))?.[1] ?? "tube";
const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const bars = (from: number, to: number, step: number, y: number, height: number) =>
  range(Math.floor((to - from) / step) + 1).map((index) => `M${from + index * step} ${y}v${height}`).join("");

/** Mái hiên sọc, thứ gần như nhà phố nào cũng có. */
function Awning({ x, y, width }: { x: number; y: number; width: number }) {
  const stripe = width / 8;
  return (
    <>
      <path className="ha-wall" d={`M${x} ${y}h${width}l4 11h-${width + 8}z`} />
      {range(4).map((index) => {
        const left = x + index * 2 * stripe;
        const lean = (at: number) => at + ((at - x) / width) * 8 - 4;
        return <path key={index} className="ha-roof" d={`M${left} ${y}h${stripe}L${lean(left + stripe)} ${y + 11}H${lean(left)}z`} />;
      })}
    </>
  );
}

function Tube({ floors, variant }: { floors: number; variant: number }) {
  const ground = 42;
  const storey = 35;
  const body = ground + (floors - 1) * storey;
  const height = body + 32;
  const top = height - body;
  return {
    width: 64,
    height,
    art: (
      <>
        {variant === 0 && (
          <>
            <rect className="ha-wall" x="36" y={top - 24} width="20" height="24" />
            <rect className="ha-roof" x="34" y={top - 27} width="24" height="4" />
            <path className="ha-stroke" d={`M13 ${top - 8}v-6m14 6v-6`} />
            <rect className="ha-tank" x="9" y={top - 24} width="22" height="11" rx="5.5" />
            <path className="ha-stroke" d={`M4 ${top - 7}h32${bars(6, 34, 4, top - 7, 7)}`} />
          </>
        )}
        {variant === 1 && (
          <>
            <path className="ha-roof" d={`M0 ${top}L32 ${top - 23}L64 ${top}z`} />
            <circle className="ha-win" cx="32" cy={top - 8} r="4" />
          </>
        )}
        {variant === 2 && (
          <>
            <path className="ha-shade" d={`M4 ${top}v-7h12v-6a16 12 0 0 1 32 0v6h12v7z`} />
            <circle className="ha-wall" cx="32" cy={top - 11} r="5" />
          </>
        )}
        <rect className="ha-wall" x="4" y={top} width="56" height={body} />
        <rect className="ha-shade" x="52" y={top} width="8" height={body} />
        {range(floors - 1).map((index) => {
          const y = top + index * storey;
          return (
            <g key={index}>
              {variant === 0 && (
                <>
                  <rect className="ha-win" x="10" y={y + 7} width="17" height="24" />
                  <path className="ha-stroke" d={`M18.5 ${y + 7}v24`} />
                  <rect className="ha-win is-b" x="33" y={y + 7} width="14" height="14" />
                  <path className="ha-stroke" d={`M6 ${y + 20}h43${bars(6, 49, 4, y + 20, 11)}`} />
                </>
              )}
              {variant === 1 && [9, 31].map((x, side) => (
                <g key={x}>
                  <rect className="ha-roof" x={x - 1} y={y + 8} width="19" height="17" />
                  <rect className={side ? "ha-win is-b" : "ha-win"} x={x + 3} y={y + 8} width="11" height="17" />
                  <path className="ha-stroke" d={`M${x + 8.5} ${y + 8}v17`} />
                </g>
              ))}
              {variant === 2 && (
                <>
                  <path className="ha-win" d={`M10 ${y + 27}v-13a7 7 0 0 1 14 0v13z`} />
                  <path className="ha-win is-b" d={`M32 ${y + 27}v-13a7 7 0 0 1 14 0v13z`} />
                  <path className="ha-leaf" d={`M8 ${y + 28}q2-6 5-1q3-6 6 0q3-5 6 1zM30 ${y + 28}q2-6 5-1q3-6 6 0q3-5 6 1z`} />
                </>
              )}
              <rect className="ha-roof" x="2" y={y + 31} width="60" height="4" />
            </g>
          );
        })}
        <rect className="ha-door" x="9" y={height - 27} width="29" height="27" />
        <path className="ha-stroke is-soft" d={range(5).map((index) => `M9 ${height - 22 + index * 5}h29`).join("")} />
        <rect className="ha-win" x="43" y={height - 27} width="11" height="27" />
        <Awning x={4} y={height - 40} width={56} />
      </>
    ),
  };
}

function Tower({ floors, variant }: { floors: number; variant: number }) {
  const storey = 18;
  const lobby = 28;
  const body = lobby + floors * storey;
  const height = body + 28;
  const top = height - body;
  return {
    width: 88,
    height,
    art: (
      <>
        <path className="ha-stroke" d={`M44 ${top - 12}V2`} />
        <rect className="ha-shade" x="24" y={top - 13} width="40" height="14" />
        <rect className="ha-roof" x="20" y={top - 15} width="48" height="4" />
        <rect className="ha-wall" x="6" y={top} width="76" height={body} />
        <rect className="ha-shade" x="72" y={top} width="10" height={body} />
        {variant !== 1 && <rect className="ha-roof" x="38" y={top} width="12" height={body - lobby} />}
        {range(floors).map((index) => {
          const y = top + 5 + index * storey;
          return (
            <g key={index}>
              {(variant === 1 ? [12, 27, 42, 57] : [12, 25, 54]).map((x, column) => (
                <rect key={x} className={(index + column) % 3 ? "ha-win" : "ha-win is-b"} x={x} y={y} width={variant === 1 ? 11 : 9} height="9" />
              ))}
              {variant === 1
                ? <rect className="ha-roof" x="4" y={y + 11} width="70" height="2" />
                : <><rect className="ha-win" x="40" y={y} width="8" height="8" /><rect className="ha-shade" x="36" y={y + 8} width="16" height="4" /></>}
            </g>
          );
        })}
        <rect className="ha-win" x="13" y={height - 20} width="54" height="20" />
        <path className="ha-stroke" d={`M26 ${height - 20}v20m28-20v20`} />
        <rect className="ha-door" x="35" y={height - 18} width="11" height="18" />
        <rect className="ha-roof" x="8" y={height - 25} width="66" height="5" />
      </>
    ),
  };
}

function Villa({ variant }: { variant: number }) {
  return {
    width: 148,
    height: 112,
    art: (
      <>
        <path className="ha-stroke is-trunk" d="M16 112V74" />
        <circle className="ha-leaf" cx="16" cy="62" r="15" /><circle className="ha-leaf" cx="25" cy="72" r="10" />
        <path className="ha-roof" d="M30 50L50 22H92L112 50z" />
        <rect className="ha-wall" x="36" y="50" width="70" height="62" />
        <rect className="ha-shade" x="96" y="50" width="10" height="62" />
        {variant === 1
          ? <path className="ha-roof" d="M102 74L122 60L142 74z" />
          : <path className="ha-stroke" d={`M104 65h36${bars(106, 138, 4, 65, 9)}`} />}
        <rect className="ha-wall" x="106" y="74" width="32" height="38" />
        <rect className="ha-roof" x="104" y="72" width="36" height="4" />
        <rect className="ha-win" x="43" y="57" width="16" height="15" /><rect className="ha-win is-b" x="65" y="57" width="24" height="15" />
        <path className="ha-stroke" d="M51 57v15M77 57v15" />
        <rect className="ha-roof" x="34" y="78" width="74" height="3" />
        <rect className="ha-win" x="43" y="87" width="26" height="25" /><path className="ha-stroke" d="M56 87v25" />
        <rect className="ha-door" x="76" y="88" width="13" height="24" />
        <rect className="ha-win" x="112" y="84" width="20" height="16" /><path className="ha-stroke" d="M122 84v16" />
        <path className="ha-leaf" d="M100 112q3-11 9-5q5-9 11 0q6-8 12 0q6-5 9 5z" />
      </>
    ),
  };
}

function Office({ floors }: { floors: number }) {
  const storey = 22;
  const body = 38 + floors * storey;
  const height = body + 14;
  const top = height - body;
  return {
    width: 104,
    height,
    art: (
      <>
        <rect className="ha-tank" x="58" y={top - 11} width="22" height="11" />
        <path className="ha-stroke" d={`M62 ${top - 8}h14m-14 3h14`} />
        <rect className="ha-wall" x="6" y={top} width="92" height={body} />
        <rect className="ha-roof" x="4" y={top - 3} width="96" height="5" />
        <rect className="ha-roof" x="10" y={top + 8} width="9" height={body - 54} />
        {range(floors).map((index) => {
          const y = top + 8 + index * storey;
          return (
            <g key={index}>
              <rect className={index % 2 ? "ha-win is-b" : "ha-win"} x="25" y={y} width="67" height="13" />
              <path className="ha-stroke" d={bars(38.4, 80, 13.4, y, 13)} />
            </g>
          );
        })}
        <rect className="ha-win" x="12" y={height - 26} width="34" height="26" /><rect className="ha-win" x="62" y={height - 26} width="30" height="26" />
        <rect className="ha-door" x="48" y={height - 26} width="12" height="26" />
        <Awning x={8} y={height - 38} width={88} />
      </>
    ),
  };
}

function Lot({ area }: { area?: number }) {
  return {
    width: 116,
    height: 78,
    art: (
      <>
        <path className="ha-stroke is-trunk" d="M96 78V46" />
        <circle className="ha-leaf" cx="96" cy="34" r="14" /><circle className="ha-leaf" cx="87" cy="44" r="9" />
        <path className="ha-leaf" d="M0 78q4-9 9-3q4-12 10-2q5-8 10 0q8-7 13 1q6-8 11 0q6-6 11 1q8-8 13 0q5-8 11 0q6-7 12 0q8-6 16 3z" />
        <path className="ha-stroke is-post" d="M34 78V40" />
        <rect className="ha-board" x="10" y="22" width="50" height="24" rx="2" />
        <text className="ha-text" x="35" y="38" textAnchor="middle">{formatArea(area) || "Đất"}</text>
        <path className="ha-stroke is-fence" d={`M2 64h108M2 71h108${bars(6, 108, 17, 58, 20)}`} />
      </>
    ),
  };
}

function draw(shape: HouseShape) {
  const variant = shape.id % 3;
  switch (kindOf(shape.categoryName)) {
    case "tower": return Tower({ floors: 6 + (shape.id * 7) % 5, variant });
    case "villa": return Villa({ variant });
    case "office": return Office({ floors: clamp(shape.floorCount || 3, 2, 6) });
    case "lot": return Lot({ area: shape.area });
    default: return Tube({ floors: clamp(shape.floorCount || 2, 1, 5), variant });
  }
}

/** Hình vẽ theo loại nhà, số tầng, diện tích ghi trên tin. Không phải ảnh của căn nhà. */
export const HouseArt = memo(function HouseArt({ shape, className = "" }: { shape: HouseShape; className?: string }): ReactNode {
  const { width, height, art } = draw(shape);
  return (
    <svg className={`house-art tone-${(shape.id * 5) % 4} ${className}`} viewBox={`0 0 ${width} ${height}`} width={width} height={height}
      style={{ "--w": width, "--h": height } as CSSProperties} aria-hidden="true">
      {art}
    </svg>
  );
});
