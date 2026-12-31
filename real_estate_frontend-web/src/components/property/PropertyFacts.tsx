import { Bath, BedDouble, Layers3, Ruler } from "lucide-react";
import type { Property } from "../../types";
import { formatArea } from "../../utils/format";

/** Chỉ hiện thông số có thật trong tin. */
export function PropertyFacts({ property, all = false }: { property: Property; all?: boolean }) {
  const facts = [
    { icon: Ruler, text: formatArea(property.area), label: "Diện tích" },
    { icon: BedDouble, text: property.bedroomCount ? `${property.bedroomCount} PN` : undefined, label: "Phòng ngủ" },
    { icon: Bath, text: property.bathroomCount ? `${property.bathroomCount} WC` : undefined, label: "Phòng tắm" },
    { icon: Layers3, text: property.floorCount && property.floorCount > 1 ? `${property.floorCount} tầng` : undefined, label: "Số tầng" },
  ].filter((fact) => fact.text);
  if (!facts.length) return null;
  return (
    <ul className="property-facts">
      {facts.slice(0, all ? 4 : 3).map(({ icon: Icon, text, label }) => <li key={label} title={label}><Icon aria-hidden="true" /><span className="sr-only">{label}: </span>{text}</li>)}
    </ul>
  );
}
