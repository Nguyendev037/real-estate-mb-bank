import { useState } from "react";
import { Plus, SearchX } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { PropertyImage } from "../../components/property/PropertyImage";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { Pagination } from "../../components/ui/Pagination";
import { State } from "../../components/ui/State";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { toast } from "../../components/ui/toast";
import { AssignDialog } from "../../features/admin/AssignDialog";
import { DataTable } from "../../features/admin/DataTable";
import type { Column } from "../../features/admin/DataTable";
import { useWorkspace } from "../../features/admin/workspace";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { AdminProperty } from "../../services/api/admin/adminApi";
import { formatArea, formatDay, formatPrice, statusLabel, statusTone } from "../../utils/format";

const PAGE_SIZE = 12;
const statuses = ["Chờ duyệt", "Đang mở bán", "Từ chối", "Đã xóa"];
const filters = ["title", "typeId", "categoryId", "districtId"];

export function AdminPropertiesScreen() {
  const [search, setSearch] = useSearchParams();
  const { workspace, refresh } = useWorkspace();
  const [removing, setRemoving] = useState<AdminProperty>();
  const [assigning, setAssigning] = useState<AdminProperty>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const page = Math.max(1, Number(search.get("page")) || 1);
  const status = search.get("status") ?? "";
  const list = useLoad(`admin-properties?${search}`, () =>
    adminApi.properties({ page, size: PAGE_SIZE, status, ...Object.fromEntries(filters.map((name) => [name, search.get(name) ?? ""])) }));
  const counts = useLoad("admin-property-counts", adminApi.propertyCounts);
  const choices = useLoad("admin-property-filters", async () => {
    const [types, categories, districts] = await Promise.all([adminApi.catalog("types"), adminApi.catalog("categories"), adminApi.catalog("districts")]);
    return { typeId: types, categoryId: categories, districtId: districts };
  });

  const hrefWith = (changes: Record<string, string>) => {
    const next = new URLSearchParams(search);
    for (const [name, value] of Object.entries({ page: "", ...changes })) if (value) next.set(name, value); else next.delete(name);
    return `?${next}`;
  };
  const apply = (changes: Record<string, string>) => setSearch(hrefWith(changes).slice(1));
  const filtered = filters.some((name) => search.get(name));

  async function remove() {
    if (!removing) return;
    setBusy(true);
    setFailure("");
    try {
      await adminApi.removeProperty(removing.id);
      setRemoving(undefined);
      toast("Đã xóa tin.");
      list.reload();
      counts.reload();
      refresh();
    } catch (problem) {
      setFailure(problem instanceof Error ? problem.message : "Chưa xóa được tin.");
    } finally {
      setBusy(false);
    }
  }

  const columns: Column<AdminProperty>[] = [
    { head: "Tin", cell: (item) => (
      <Link className="cell-listing" to={item.status === "Chờ duyệt" ? `/admin/review?id=${item.id}` : `/admin/properties/${item.id}/edit`}>
        <span className="review-thumb"><PropertyImage src={item.images?.[0] ?? item.image} alt="" loading="lazy" /></span>
        <span><b className="cell-main">{item.title}</b><small className="cell-sub">#{item.id}, {[item.typeName, item.categoryName].filter(Boolean).join(", ")}</small></span>
      </Link>
    ) },
    { head: "Giá", className: "is-tight", cell: (item) => <><span className="admin-price">{formatPrice(item)}</span><small className="cell-sub">{formatArea(item.area)}</small></> },
    { head: "Người đăng", cell: (item) => <>{item.userFullname || "Chưa có tên"}<small className="cell-sub">{item.userPhone}</small></> },
    { head: "Trạng thái", className: "is-tight", cell: (item) => <><StatusBadge tone={statusTone(item.status)}>{statusLabel(item.status)}</StatusBadge><small className="cell-sub">{formatDay(item.createdDate)}</small></> },
    { head: <span className="sr-only">Thao tác</span>, className: "is-actions", cell: (item) => item.status === "Đã xóa" ? null : (
      <div className="row-actions">
        <Link className="button button-quiet button-small" to={`/admin/properties/${item.id}/edit`}>Sửa</Link>
        {workspace?.admin && <button type="button" className="button button-quiet button-small" onClick={() => setAssigning(item)}>Giao việc</button>}
        <button type="button" className="button button-quiet button-small" onClick={() => setRemoving(item)}>Xóa</button>
      </div>
    ) },
  ];

  return (
    <section className="admin-page">
      <PageHeader title="Tin đăng" description={workspace?.admin === false ? "Các tin được giao cho bạn." : "Mọi tin trên Nhà Thật, mới nhất ở trên."}
        action={workspace?.admin && <Link className="button button-primary" to="/admin/properties/new"><Plus aria-hidden="true" />Thêm tin</Link>} />
      <nav className="admin-tabs" aria-label="Lọc theo trạng thái">
        <Link to={hrefWith({ status: "" })} aria-current={!status || undefined}>Tất cả</Link>
        {statuses.map((value) => <Link key={value} to={hrefWith({ status: value })} aria-current={status === value || undefined}>{statusLabel(value)}<small>{counts.data?.[value] ?? ""}</small></Link>)}
      </nav>
      <form className="admin-toolbar" onSubmit={(event) => { event.preventDefault(); apply({ title: String(new FormData(event.currentTarget).get("title")).trim() }); }}>
        <input type="search" name="title" key={search.get("title")} defaultValue={search.get("title") ?? ""} placeholder="Tìm theo tiêu đề" aria-label="Tìm theo tiêu đề" />
        {([["typeId", "Bán và cho thuê"], ["categoryId", "Mọi loại nhà"], ["districtId", "Mọi quận"]] as const).map(([name, all]) => (
          <select key={name} aria-label={all} value={search.get(name) ?? ""} onChange={(event) => apply({ [name]: event.target.value })}>
            <option value="">{all}</option>
            {choices.data?.[name].map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        ))}
        {filtered && <Link className="button button-quiet" to={hrefWith(Object.fromEntries(filters.map((name) => [name, ""])))}>Bỏ lọc</Link>}
      </form>
      <DataTable label="Danh sách tin đăng" columns={columns} rows={list.data?.items} loading={list.loading} error={list.error} onRetry={list.reload}
        empty={<State icon={<SearchX />} title="Không có tin nào" text={filtered ? "Không tin nào khớp bộ lọc. Hãy bỏ bớt điều kiện." : "Chưa có tin ở trạng thái này."} />} />
      <Pagination page={page} totalPages={list.data?.totalPages ?? 0} hrefFor={(target) => hrefWith({ page: String(target) })} label="Trang tin đăng" />
      <AssignDialog target={assigning && { kind: "properties", id: assigning.id, name: assigning.title }} onClose={() => setAssigning(undefined)} />
      <ConfirmDialog open={Boolean(removing)} onClose={() => { setRemoving(undefined); setFailure(""); }} onConfirm={remove} title="Xóa tin này?" confirmLabel="Xóa tin" busy={busy} error={failure}>
        <p><b>{removing?.title}</b> sẽ ẩn khỏi trang tìm nhà. Tin vẫn nằm trong mục Đã xóa nhưng không mở lại được.</p>
      </ConfirmDialog>
    </section>
  );
}
