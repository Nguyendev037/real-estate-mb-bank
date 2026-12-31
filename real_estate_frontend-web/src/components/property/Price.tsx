import type { Property } from "../../types";
import { formatMoney, isMonthly } from "../../utils/format";

/** Giá trên tin. Tin thuê luôn ghi rõ là giá mỗi tháng. */
export function Price({ property }: { property: Pick<Property, "price" | "typeId"> }) {
  return <>{formatMoney(property.price)}{isMonthly(property) && <small>/tháng</small>}</>;
}
