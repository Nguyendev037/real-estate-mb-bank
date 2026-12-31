import { useState } from "react";
import type { FormEvent } from "react";
import { ChevronLeft, CircleAlert } from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import { AdminField } from "../../features/admin/AdminField";
import type { FieldSpec } from "../../features/admin/AdminField";
import { useWorkspace } from "../../features/admin/workspace";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { AdminProperty, CatalogItem } from "../../services/api/admin/adminApi";
import { ApiError } from "../../services/api/core/http";

const numeric = ["price", "area", "floorCount", "bedroomCount", "bathroomCount", "typeId", "categoryId", "wardId", "districtId", "userId"];
const asOptions = (items?: CatalogItem[]) => items?.map((item) => ({ value: item.id, label: item.name }));

export function AdminPropertyFormScreen() {
  const { id } = useParams();
  const { data, error, reload } = useLoad(`admin-property-form-${id ?? "new"}`, async () => {
    const [property, types, categories, districts, wards] = await Promise.all([
      id ? adminApi.property(Number(id)) : undefined, adminApi.catalog("types"), adminApi.catalog("categories"), adminApi.catalog("districts"), adminApi.catalog("wards"),
    ]);
    return { property, types, categories, districts, wards };
  });
  if (error) return <section className="admin-page"><State tone="error" icon={<CircleAlert />} title="Chưa mở được tin này" text={error} action={<button type="button" className="button button-secondary" onClick={reload}>Thử lại</button>} /></section>;
  return (
    <section className="admin-page admin-form-page">
      {data ? <PropertyForm key={id} {...data} /> : <div className="skeleton-block is-table" role="status" aria-label="Đang tải tin" />}
    </section>
  );
}

function PropertyForm({ property, types, categories, districts, wards }: { property?: AdminProperty; types: CatalogItem[]; categories: CatalogItem[]; districts: CatalogItem[]; wards: CatalogItem[] }) {
  const navigate = useNavigate();
  const back = useSearchParams()[0].get("from") === "review" && property ? `/admin/review?id=${property.id}` : "/admin/properties";
  const { refresh } = useWorkspace();
  const people = useLoad(property ? "admin-people-skip" : "admin-people", () => property ? Promise.resolve([]) : adminApi.people());
  const [districtId, setDistrictId] = useState(property?.districtId ?? wards.find((ward) => ward.id === property?.wardId)?.districtId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wrong, setWrong] = useState<Record<string, string>>({});

  const groups: { title: string; fields: FieldSpec[] }[] = [
    { title: "Tin", fields: [
      ...(property ? [] : [{ name: "userId", label: "Người đăng", type: "select" as const, required: true, wide: true, options: people.data?.map((person) => ({ value: person.id, label: `${person.name || person.username} (${person.username})` })) }]),
      { name: "title", label: "Tiêu đề", required: true, wide: true },
      { name: "typeId", label: "Hình thức", type: "select", required: true, options: asOptions(types) },
      { name: "categoryId", label: "Loại nhà", type: "select", required: true, options: asOptions(categories) },
      { name: "price", label: "Giá (đồng)", type: "number", step: "any", required: true, hint: "Tin cho thuê ghi giá một tháng." },
      { name: "area", label: "Diện tích (m²)", type: "number", step: "0.01", required: true },
      { name: "description", label: "Mô tả", type: "textarea" },
    ] },
    { title: "Địa chỉ", fields: [
      { name: "address", label: "Số nhà, tên đường", required: true, wide: true },
      { name: "wardId", label: "Phường xã", type: "select", required: true, options: asOptions(wards.filter((ward) => !districtId || ward.districtId === districtId)) },
    ] },
    { title: "Chi tiết", fields: [
      { name: "bedroomCount", label: "Phòng ngủ", type: "number" }, { name: "bathroomCount", label: "Phòng tắm", type: "number" },
      { name: "floorCount", label: "Số tầng", type: "number" }, { name: "direction", label: "Hướng" }, { name: "legal", label: "Pháp lý", wide: true },
    ] },
  ];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([name, value]) =>
      [name, value === "" ? undefined : numeric.includes(name) ? Number(value) : String(value).trim()]));
    setBusy(true);
    setError("");
    setWrong({});
    try {
      await adminApi.saveProperty({ city: "Hồ Chí Minh", ...property, ...values });
      toast(property ? "Đã lưu tin." : "Đã thêm tin.");
      refresh();
      navigate(back);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Chưa lưu được tin.");
      if (failure instanceof ApiError) setWrong(failure.fields);
      setBusy(false);
      scrollTo({ top: 0 });
    }
  }
  return (
    <>
      <Link className="back-link" to={back}><ChevronLeft aria-hidden="true" />{back.includes("review") ? "Duyệt tin" : "Tin đăng"}</Link>
      <PageHeader title={property ? "Sửa tin" : "Thêm tin"} description={property ? `Tin #${property.id} của ${property.userFullname || "người đăng"}.` : "Thêm tin thay cho người đăng."} />
      <form className="admin-panel" onSubmit={submit}>
        <div className="admin-form">
          {error && <p className="form-error" role="alert">{error}</p>}
          {groups.map(({ title, fields }) => [
            <h2 key={title}>{title}</h2>,
            title === "Địa chỉ" && (
              <div className="field" key="district">
                <label htmlFor="admin-district">Quận huyện</label>
                <select id="admin-district" name="districtId" required value={districtId ?? ""} onChange={(event) => setDistrictId(Number(event.target.value) || undefined)}>
                  <option value="" disabled>Chọn</option>
                  {districts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}
                </select>
              </div>
            ),
            ...fields.map((field) => <AdminField key={`${field.name}-${field.name === "wardId" ? districtId : ""}`} field={field} error={wrong[field.name]}
              value={field.name === "wardId" && property?.districtId !== undefined && property.districtId !== districtId ? undefined : property?.[field.name as keyof AdminProperty]} />),
          ])}
        </div>
        <div className="admin-form-actions">
          <Link className="button button-secondary" to={back}>Hủy</Link>
          <LoadingButton type="submit" className="button button-primary" loading={busy} loadingLabel="Đang lưu…">Lưu tin</LoadingButton>
        </div>
      </form>
    </>
  );
}
