import type { ReactNode } from "react";
import { useViewTransitionState } from "react-router-dom";
import { Link } from "../ui/Navigation";
import { getPropertyImages } from "../../services/images/propertyImages";
import { prefetchImage } from "../../services/images/imagePrefetch";
import type { Property } from "../../types";
import { formatPlace } from "../../utils/format";
import { Price } from "./Price";
import { PropertyFacts } from "./PropertyFacts";
import { PropertyImage } from "./PropertyImage";
import { SaveButton } from "./SaveButton";

const place = (property: Property) =>
  formatPlace(property) || property.city || "Địa chỉ đang cập nhật";

export function PropertyCard({ property, priority = false, children }: { property: Property; priority?: boolean; children?: ReactNode }) {
  const href = `/properties/${property.id}`;
  const image = getPropertyImages(property)[0];
  const opening = useViewTransitionState(href);
  const warmCover = () => prefetchImage(image);
  return (
    <article className="property-card" onPointerEnter={warmCover} onFocus={warmCover} onTouchStart={warmCover}>
      <div className="property-image" style={opening ? { viewTransitionName: "property-hero" } : undefined}>
        <PropertyImage src={image} art={property} alt="" loading={priority ? "eager" : "lazy"} />
        <span className="property-type">{property.typeId === 2 ? "Cho thuê" : "Mua bán"}</span>
      </div>
      <div className="property-body">
        <p className="property-price"><Price property={property} /></p>
        <h3><Link to={href}>{property.title || "Tin chưa có tiêu đề"}</Link></h3>
        <p className="property-place">{place(property)}</p>
        <PropertyFacts property={property} />
        {children}
      </div>
      <SaveButton propertyId={property.id} />
    </article>
  );
}

export function PropertyRow({ property, children }: { property: Property; children?: ReactNode }) {
  return (
    <article className="property-row">
      <div className="property-image"><PropertyImage src={getPropertyImages(property)[0]} art={property} alt="" loading="lazy" width={120} height={90} /></div>
      <div className="property-body">
        <p className="property-price"><Price property={property} /></p>
        <h3><Link to={`/properties/${property.id}`}>{property.title || "Tin chưa có tiêu đề"}</Link></h3>
        <p className="property-place">{place(property)}</p>
        {children}
      </div>
    </article>
  );
}
