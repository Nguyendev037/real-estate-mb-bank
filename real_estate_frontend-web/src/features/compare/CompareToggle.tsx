import { useCompare, MAX_COMPARE } from "./compareStore";

export function CompareToggle({ propertyId }: { propertyId: number }) {
  const { ids, full, toggle } = useCompare();
  const checked = ids.includes(propertyId);
  return (
    <label className="compare-toggle" title={full && !checked ? `So sánh tối đa ${MAX_COMPARE} tin` : undefined}>
      <input type="checkbox" checked={checked} disabled={full && !checked} onChange={() => toggle(propertyId)} />
      So sánh
    </label>
  );
}
