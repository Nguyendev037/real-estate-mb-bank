import { useState } from "react";
import { FolderTree, Plus } from "lucide-react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { PageHeader } from "../../components/ui/PageHeader";
import { Pagination } from "../../components/ui/Pagination";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import type { FieldSpec } from "../../features/admin/AdminField";
import { DataTable } from "../../features/admin/DataTable";
import { FormDialog } from "../../features/admin/FormDialog";
import { catalogs } from "../../features/admin/catalogs";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { CatalogItem } from "../../services/api/admin/adminApi";

const PAGE_SIZE = 20;
/** Ba vai trò này được kiểm tra trong code nên không đổi mã và không xóa được. */
const lockedRoles = ["ROLE_ADMIN", "ROLE_STAFF", "ROLE_USER"];

export function AdminCatalogScreen() {
  const { kind } = useParams();
  const catalog = catalogs.find((item) => item.kind === kind);
  return catalog ? <Catalog key={kind} {...catalog} /> : <Navigate to="/admin/catalogs/types" replace />;
}

function Catalog({ kind, title, description, noun }: (typeof catalogs)[number]) {
  const [search, setSearch] = useSearchParams();
  const [editing, setEditing] = useState<Partial<CatalogItem>>();
  const [removing, setRemoving] = useState<CatalogItem>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const wards = kind === "wards";
  const { data, error, loading, reload } = useLoad(`catalog-${kind}`, () => adminApi.catalog(kind));
  const districts = useLoad(`catalog-parent-${wards}`, () => wards ? adminApi.catalog("districts") : Promise.resolve([]));

  const keyword = search.get("keyword") ?? "";
  const needle = keyword.toLocaleLowerCase("vi");
  const matches = data?.filter((item) => [item.name, item.code, item.districtName].some((text) => text?.toLocaleLowerCase("vi").includes(needle)));
  const totalPages = Math.ceil((matches?.length ?? 0) / PAGE_SIZE);
  const page = Math.min(Math.max(1, Number(search.get("page")) || 1), Math.max(1, totalPages));
  const locked = (item?: Partial<CatalogItem>) => kind === "roles" && lockedRoles.includes(item?.code ?? "");

  const fields: FieldSpec[] = [
    { name: "name", label: "Tên", required: true, wide: true },
    { name: "code", label: "Mã", required: true, wide: !wards, readOnly: locked(editing), hint: locked(editing) ? "Mã này đang dùng trong hệ thống nên không đổi được." : "Viết hoa, không dấu, ví dụ CAN_HO." },
    ...(wards ? [{ name: "districtId", label: "Quận huyện", type: "select" as const, required: true, options: districts.data?.map((item) => ({ value: item.id, label: item.name })) }] : []),
  ];

  async function save(form: FormData) {
    const text = (name: string) => String(form.get(name) ?? "").trim();
    await adminApi.saveCatalogItem(kind, { id: editing?.id, name: text("name"), code: text("code"), ...(wards && { districtId: Number(text("districtId")) }) });
    toast(`Đã lưu ${noun}.`);
    reload();
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    setFailure("");
    try {
      await adminApi.removeCatalogItem(kind, removing.id);
      toast(`Đã xóa ${noun}.`);
      setRemoving(undefined);
      reload();
    } catch (problem) {
      setFailure(problem instanceof Error ? problem.message : "Chưa xóa được mục này.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-page">
      <PageHeader title={title} description={description} action={<button type="button" className="button button-primary" onClick={() => setEditing({})}><Plus aria-hidden="true" />Thêm {noun}</button>} />
      <form className="admin-toolbar" onSubmit={(event) => { event.preventDefault(); const text = String(new FormData(event.currentTarget).get("keyword")).trim(); setSearch(text ? { keyword: text } : {}); }}>
        <input type="search" name="keyword" key={keyword} defaultValue={keyword} placeholder={wards ? "Tìm theo tên, mã hoặc quận" : "Tìm theo tên hoặc mã"} aria-label="Tìm trong danh mục" />
      </form>
      <DataTable label={title} rows={matches?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} loading={loading} error={error} onRetry={reload}
        empty={<State icon={<FolderTree />} title={keyword ? "Không có mục nào khớp" : `Chưa có ${noun} nào`} text={keyword ? "Hãy thử từ khóa ngắn hơn." : "Thêm mục đầu tiên để dùng khi đăng tin."} />}
        columns={[
          { head: "Tên", cell: (item) => <b className="cell-main">{item.name}</b> },
          { head: "Mã", cell: (item) => item.code },
          ...(wards ? [{ head: "Quận huyện", cell: (item: CatalogItem) => item.districtName }] : []),
          { head: <span className="sr-only">Thao tác</span>, className: "is-actions", cell: (item) => (
            <div className="row-actions">
              <button type="button" className="button button-quiet button-small" onClick={() => setEditing(item)}>Sửa</button>
              {!locked(item) && <button type="button" className="button button-quiet button-small" onClick={() => setRemoving(item)}>Xóa</button>}
            </div>
          ) },
        ]} />
      <Pagination page={page} totalPages={totalPages} hrefFor={(target) => `?${new URLSearchParams({ ...(keyword && { keyword }), page: String(target) })}`} label={`Trang ${noun}`} />
      <FormDialog open={Boolean(editing)} onClose={() => setEditing(undefined)} title={`${editing?.id ? "Sửa" : "Thêm"} ${noun}`} fields={fields} values={{ ...editing }} onSubmit={save} />
      <ConfirmDialog open={Boolean(removing)} onClose={() => { setRemoving(undefined); setFailure(""); }} onConfirm={remove} title={`Xóa ${noun} này?`} confirmLabel="Xóa" busy={busy} error={failure}>
        <p>Bạn sắp xóa <b>{removing?.name}</b>. Không khôi phục lại được.</p>
      </ConfirmDialog>
    </section>
  );
}
