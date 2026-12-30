import { useEffect, useState } from "react";
import { propertyApi } from "../../services/api/property/propertyApi";
import { formatArea, formatMoney } from "../../utils/format";
import type { Property } from "../../types";

export function ComparableListings({ values, exclude }: { values: Record<string, string>; exclude?: number }) {
  const { typeId, categoryId, districtId } = values;
  const query =
    typeId && categoryId && districtId
      ? new URLSearchParams({ typeId, categoryId, districtId, page: "1", limit: "5" }).toString()
      : "";
  const [result, setResult] = useState<{ query: string; items: Property[] }>();
  useEffect(() => {
    if (!query) return;
    let active = true;
    const timer = window.setTimeout(() => {
      propertyApi
        .list(new URLSearchParams(query))
        .then(({ content }) => {
          if (active) setResult({ query, items: content });
        })
        .catch(() => {
          if (active) setResult(undefined);
        });
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);
  if (!query || result?.query !== query) return null;
  const items = result.items.filter((item) => item.id !== exclude);
  return (
    <section className="post-comparable">
      <h3>Tin tương tự đang hiển thị</h3>
      {items.length ? (
        items.map(({ id, price, area }) => (
          <p key={id}>
            <strong>{formatMoney(price)}</strong>
            {area ? ` · ${formatArea(area)}` : ""}
            {typeId === "1" && price && area ? ` · ${formatMoney(price / area)}/m²` : ""}
          </p>
        ))
      ) : (
        <p>Chưa có tin tương tự ở quận này.</p>
      )}
      <small>Đây là giá người khác đang rao, không phải định giá.</small>
    </section>
  );
}
