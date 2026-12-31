import type { Property } from "../../types";

export const STEPS = 200;
const TY = 1_000_000_000;
const TRIEU = 1_000_000;

/** Mốc giá tròn mà người ta hay nói tới. */
function roundPrice(price: number) {
  const step = price < 20 * TRIEU ? 0.5 * TRIEU : price < 100 * TRIEU ? TRIEU : price < TY ? 5 * TRIEU
    : price < 10 * TY ? 0.1 * TY : price < 30 * TY ? 0.5 * TY : TY;
  return Math.round(price / step) * step;
}

/** Thang giá theo tỷ lệ nhân: đoạn 3 đến 6 triệu dài bằng đoạn 30 đến 60 triệu, vì giá thật phân bố như vậy. */
export function priceScale(properties: Property[], bucketCount: number) {
  const prices = properties.map((property) => property.price || 0).filter((price) => price > 0).sort((a, b) => a - b);
  if (prices.length < 2 || prices[0] === prices.at(-1)) return undefined;
  const min = Math.log(prices[0] * 0.92);
  const max = Math.log(prices.at(-1)! * 1.04);
  const toStep = (price: number) => Math.round(((Math.log(price) - min) / (max - min)) * STEPS);
  const buckets = Array.from({ length: bucketCount }, () => 0);
  prices.forEach((price) => { buckets[Math.min(bucketCount - 1, Math.floor((toStep(price) / STEPS) * bucketCount))] += 1; });
  return {
    buckets,
    tallest: Math.max(...buckets),
    median: prices[Math.floor(prices.length / 2)],
    toStep: (price: number) => Math.min(STEPS, Math.max(0, toStep(price))),
    /** Kéo hết thanh thì không giới hạn nữa. */
    toPrice: (step: number) => roundPrice(Math.exp(min + (step / STEPS) * (max - min))),
  };
}
