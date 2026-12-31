import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Users } from "lucide-react";
import { AssignDialog } from "../../features/admin/AssignDialog";
import type { FieldSpec } from "../../features/admin/AdminField";
import { DataTable } from "../../features/admin/DataTable";
import type { Column } from "../../features/admin/DataTable";
import { FormDialog } from "../../features/admin/FormDialog";
import { Avatar } from "../../components/ui/Avatar";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { PageHeader } from "../../components/ui/PageHeader";
import { Pagination } from "../../components/ui/Pagination";
import { State } from "../../components/ui/State";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { toast } from "../../components/ui/toast";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { AdminUser } from "../../services/api/admin/adminApi";

const PAGE_SIZE = 15;
const STATUS_OPTIONS = [
  { value: 1, label: "Đang hoạt động" },
  { value: 0, label: "Đã khóa" },
];

export function AdminUsersScreen() {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page") || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const fullname = params.get("fullname")?.trim() ?? "";
  const requestedRole = Number(params.get("roleId"));
  const roleId = Number.isSafeInteger(requestedRole) && requestedRole > 0 ? String(requestedRole) : "";

  const roles = useLoad("admin-user-roles", () => adminApi.catalog("roles"));
  const { data, error, loading, reload } = useLoad(`admin-users|${page}|${fullname}|${roleId}`, () =>
    adminApi.users({
      page,
      size: PAGE_SIZE,
      fullname: fullname || undefined,
      roleId: roleId || undefined,
    }),
  );

  const [form, setForm] = useState<{ user?: AdminUser }>();
  const [assigning, setAssigning] = useState<AdminUser>();
  const [deleting, setDeleting] = useState<AdminUser>();
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const editing = form?.user;
  const roleOptions = (roles.data ?? []).map((role) => ({ value: role.id, label: role.name }));
  const fields: FieldSpec[] = [
    { name: "fullname", label: "Họ tên" },
    { name: "username", label: "Tên đăng nhập", required: true, readOnly: Boolean(editing) },
    {
      name: "password",
      label: "Mật khẩu",
      type: "password",
      required: !editing,
      hint: editing ? "Để trống nếu giữ mật khẩu cũ." : undefined,
      autoComplete: "new-password",
    },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "phone", label: "Số điện thoại", type: "tel", required: true, autoComplete: "tel" },
    { name: "roleId", label: "Vai trò", type: "select", required: true, options: roleOptions },
    { name: "status", label: "Trạng thái", type: "select", required: true, options: STATUS_OPTIONS },
    { name: "file", label: "Ảnh đại diện", type: "file" },
  ];
  const values = editing
    ? {
        fullname: editing.fullname ?? "",
        username: editing.username ?? "",
        email: editing.email ?? "",
        phone: editing.phone ?? "",
        roleId: editing.roleId ?? "",
        status: editing.status ?? 1,
      }
    : { status: 1 };

  const columns: Column<AdminUser>[] = [
    {
      head: "Người dùng",
      cell: (user) => (
        <div className="cell-person">
          <Avatar src={user.avatar} name={user.fullname || user.username} size={36} />
          <div>
            <div className="cell-main">
              <b>{user.fullname || user.username}</b>
            </div>
            <div className="cell-sub">
              <small>{user.username}</small>
            </div>
          </div>
        </div>
      ),
    },
    {
      head: "Liên hệ",
      cell: (user) => (
        <>
          <div className="cell-main">
            <b>{user.email || "Chưa có email"}</b>
          </div>
          <div className="cell-sub">
            <small>{user.phone || "Chưa có số điện thoại"}</small>
          </div>
        </>
      ),
    },
    {
      head: "Vai trò",
      cell: (user) => (
        <div className="cell-main">
          <b>{user.roleName || "Chưa có vai trò"}</b>
        </div>
      ),
    },
    {
      head: "Trạng thái",
      cell: (user) => (
        <StatusBadge tone={user.status === 1 ? "ok" : "neutral"}>
          {user.status === 1 ? "Đang hoạt động" : "Đã khóa"}
        </StatusBadge>
      ),
    },
    {
      head: <span className="sr-only">Thao tác</span>,
      className: "is-actions",
      cell: (user) => (
        <div className="row-actions">
          <button type="button" className="button button-quiet button-small" onClick={() => setForm({ user })}>
            Sửa
          </button>
          {user.roleCode === "ROLE_USER" && (
            <button
              type="button"
              className="button button-quiet button-small"
              onClick={() => setAssigning(user)}
            >
              Giao việc
            </button>
          )}
          <button
            type="button"
            className="button button-quiet button-small"
            onClick={() => {
              setDeleteError("");
              setDeleting(user);
            }}
          >
            Xóa
          </button>
        </div>
      ),
    },
  ];

  function pageUrl(nextPage: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(nextPage));
    return `?${next}`;
  }

  function clearFilters() {
    const next = new URLSearchParams(params);
    next.delete("fullname");
    next.delete("roleId");
    next.delete("page");
    setParams(next);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await adminApi.removeUser(deleting.id);
      toast("Đã xóa tài khoản.");
      setDeleting(undefined);
      reload();
    } catch (failure) {
      setDeleteError(failure instanceof Error ? failure.message : "Chưa xóa được tài khoản.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const hasFilter = Boolean(fullname || roleId);
  const empty = hasFilter ? (
    <State
      icon={<Users />}
      title="Không có tài khoản khớp bộ lọc"
      text="Thử đổi họ tên hoặc vai trò, hoặc xóa bộ lọc để xem tất cả tài khoản."
      action={
        <button type="button" className="button button-secondary" onClick={clearFilters}>
          Xóa bộ lọc
        </button>
      }
    />
  ) : (
    <State
      icon={<Users />}
      title="Chưa có tài khoản nào"
      text="Thêm tài khoản đầu tiên để phân quyền và giao việc cho nhân viên."
      action={
        <button type="button" className="button button-primary" onClick={() => setForm({})}>
          Thêm tài khoản
        </button>
      }
    />
  );

  return (
    <section className="admin-page">
      <PageHeader
        title="Tài khoản"
        description="Quản lý tài khoản, vai trò và trạng thái hoạt động."
        action={
          <button type="button" className="button button-primary" onClick={() => setForm({})}>
            Thêm tài khoản
          </button>
        }
      />
      <form
        className="admin-toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get("fullname") ?? "").trim();
          const next = new URLSearchParams(params);
          if (value) next.set("fullname", value);
          else next.delete("fullname");
          next.delete("page");
          setParams(next);
        }}
      >
        <label>
          Họ tên
          <input
            key={fullname}
            name="fullname"
            type="search"
            defaultValue={fullname}
            placeholder="Tìm theo họ tên"
            maxLength={100}
          />
        </label>
        <label>
          Vai trò
          <select
            name="roleId"
            value={roleId}
            disabled={roles.loading}
            onChange={(event) => {
              const next = new URLSearchParams(params);
              if (event.target.value) next.set("roleId", event.target.value);
              else next.delete("roleId");
              next.delete("page");
              setParams(next);
            }}
          >
            <option value="">Tất cả vai trò</option>
            {(roles.data ?? []).map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="button button-secondary">
          Tìm
        </button>
      </form>
      <DataTable
        label="Danh sách tài khoản"
        columns={columns}
        rows={data?.items}
        loading={loading}
        error={error}
        onRetry={reload}
        empty={empty}
      />
      {data && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          hrefFor={pageUrl}
          label="Phân trang tài khoản"
        />
      )}
      <FormDialog
        key={editing ? `edit-${editing.id}` : "new"}
        open={Boolean(form)}
        onClose={() => setForm(undefined)}
        title={editing ? "Sửa tài khoản" : "Thêm tài khoản"}
        fields={fields}
        values={values}
        onSubmit={async (data) => {
          const password = data.get("password");
          if (typeof password !== "string" || !password.trim()) data.delete("password");
          const file = data.get("file");
          if (file instanceof File && file.size === 0) data.delete("file");
          if (editing) data.set("id", String(editing.id));
          await adminApi.saveUser(data);
          toast("Đã lưu tài khoản.");
          reload();
        }}
      />
      <AssignDialog
        target={
          assigning
            ? {
                kind: "users",
                id: assigning.id,
                name: assigning.fullname || assigning.username,
              }
            : undefined
        }
        onClose={() => setAssigning(undefined)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => {
          if (deleteBusy) return;
          setDeleting(undefined);
          setDeleteError("");
        }}
        onConfirm={() => {
          void confirmDelete();
        }}
        title="Xóa tài khoản?"
        confirmLabel="Xóa"
        busy={deleteBusy}
        error={deleteError}
      >
        <p>
          Xóa tài khoản <b>{deleting?.fullname || deleting?.username}</b>? Thao tác này không thể hoàn tác.
        </p>
      </ConfirmDialog>
    </section>
  );
}
