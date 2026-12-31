import type { ReactNode } from "react";
import { useViewTransitionState } from "react-router-dom";
import { getPropertyImages } from "../../services/images/propertyImages";
import { prefetchImage } from "../../services/images/imagePrefetch";
import type { Property } from "../../types";
import { formatMoney, formatPlace } from "../../utils/format";
import { Link } from "../ui/Navigation";
import { Price } from "./Price";
import { PropertyFacts } from "./PropertyFacts";
import { PropertyImage } from "./PropertyImage";
import { SaveButton } from "./SaveButton";

/** Thẻ ngang cho tin thuê: người thuê so giá mỗi tháng, giá mỗi m² và mô tả trước khi mở tin. */
export function RentCard({ property, priority = false, children }: { property: Property; priority?: boolean; children?: ReactNode }) {
  const href = `/properties/${property.id}`;
  const images = getPropertyImages(property);
  const opening = useViewTransitionState(href);
  const warmCover = () => prefetchImage(images[0]);
  return (
    <article className="property-card rent-card" onPointerEnter={warmCover} onFocus={warmCover} onTouchStart={warmCover}>
      <div className="rent-photos">
        <div className="property-image" style={opening ? { viewTransitionName: "property-hero" } : undefined}>
          <PropertyImage src={images[0]} art={property} alt="" loading={priority ? "eager" : "lazy"} />
          {property.categoryName && <span className="property-type">{property.categoryName}</span>}
        </div>
        {images.length > 2 && images.slice(1, 3).map((src) => <PropertyImage key={src} src={src} alt="" loading="lazy" />)}
      </div>
      <div className="property-body">
        <p className="property-price"><Price property={property} />
          {property.price && property.area ? <span>{formatMoney(Math.round(property.price / property.area / 1000) * 1000)} mỗi m²</span> : null}
        </p>
        <h3><Link to={href}>{property.title || "Tin chưa có tiêu đề"}</Link></h3>
        <p className="property-place">{formatPlace(property) || property.city || "Địa chỉ đang cập nhật"}</p>
        <PropertyFacts property={property} all />
        {property.description && <p className="rent-excerpt">{property.description}</p>}
        <div className="rent-actions">{children}</div>
      </div>
      <SaveButton propertyId={property.id} />
    </article>
  );
}
