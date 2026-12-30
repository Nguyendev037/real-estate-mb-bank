import { Check, Circle } from "lucide-react";

export function ListingChecklist({ values, photoCount }: { values: Record<string, string>; photoCount: number }) {
  const items = [
    ["Tiêu đề", values.title],
    ["Giá", values.price],
    ["Diện tích", values.area],
    ["Khu vực", values.districtId && values.wardId],
    ["Pháp lý", values.legal],
    ["Số phòng", values.bedroomCount || values.bathroomCount],
    ["Hướng", values.direction],
    ["Mô tả", values.description],
    [`Ảnh (${photoCount}/5)`, photoCount ? "yes" : ""],
  ];
  return (
    <section className="post-checklist">
      <h3>Tin của bạn đã có</h3>
      <ul>
        {items.map(([label, value]) => (
          <li key={label}>
            {value?.trim() ? (
              <Check aria-hidden="true" />
            ) : (
              <>
                <Circle aria-hidden="true" />
                <span className="sr-only">chưa có </span>
              </>
            )}
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
