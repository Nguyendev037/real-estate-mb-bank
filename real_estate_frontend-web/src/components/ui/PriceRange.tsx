import type { CSSProperties } from "react";
import { STEPS } from "../../entities/price/priceScale";

/** Thanh giá kèm biểu đồ: mỗi cột là số tin thật ở mức giá đó. */
export function PriceRange({ buckets, tallest, step, onStep, onCommit, label, valueText }: {
  buckets: number[];
  tallest: number;
  step: number;
  onStep: (step: number) => void;
  onCommit?: () => void;
  label: string;
  valueText: string;
}) {
  return (
    <div className="price-range" style={{ "--at": step / STEPS } as CSSProperties}>
      <div className="price-bars" aria-hidden="true">
        {buckets.map((count, index) => (
          <span key={index} className={(index + 0.5) / buckets.length <= step / STEPS ? "is-in" : undefined}
            style={{ height: count ? `${14 + (count / tallest) * 86}%` : "2px" }} />
        ))}
      </div>
      <input type="range" min={0} max={STEPS} value={step} aria-label={label} aria-valuetext={valueText}
        onChange={(event) => onStep(Number(event.target.value))} onPointerUp={onCommit} onKeyUp={onCommit} />
    </div>
  );
}
