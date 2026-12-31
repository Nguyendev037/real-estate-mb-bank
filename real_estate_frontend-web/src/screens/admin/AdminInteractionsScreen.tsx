import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { AssignDialog } from "../../features/admin/AssignDialog";
import type { FieldSpec } from "../../features/admin/AdminField";
import { DataTable } from "../../features/admin/DataTable";
import type { Column } from "../../features/admin/DataTable";
import { FormDialog } from "../../features/admin/FormDialog";
import { useWorkspace } from "../../features/admin/workspace";
import { ConfirmDialog } from "../../components/ui/Dialog";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { Pagination } from "../../components/ui/Pagination";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import { useLoad } from "../../hooks/useLoad";
import { adminApi } from "../../services/api/admin/adminApi";
import type { AdminInteraction } from "../../services/api/admin/adminApi";
import { formatDate } from "../../utils/format";

const PAGE_SIZE = 15;

export function AdminInteractionsScreen() {
  const { workspace } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page") || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const title = params.get("title")?.trim() ?? "";
  const requestedType = Number(params.get("interactionTypeId"));
  const interactionTypeId =
    Number.isSafeInteger(requestedType) && requestedType > 0 ? String(requestedType) : "";

  const types = useLoad("admin-interaction-types", () => adminApi.catalog("interaction-types"));
  const { data, error, loading, reload } = useLoad(
    `admin-interactions|${page}|${title}|${interactionTypeId}`,
    () =>
      adminApi.interactions({
        page,
        size: PAGE_SIZE,
        title: title || undefined,
        interactionTypeId: interactionTypeId || undefined,
      }),
  );

  const [form, setForm] = useState<{ interaction?: AdminInteraction }>();
  const [assigning, setAssigning] = useState<AdminInteraction>();
  const [deleting, setDeleting] = useState<AdminInteraction>();
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const editing = form?.interaction;
  const fields: FieldSpec[] = [
    {
      name: "interactionTypeId",
      label: "Loại liên hệ",
      type: "select",
      required: true,
      options: (types.data ?? []).map((item) => ({ value: item.id, label: item.name })),
    },
    { name: "message", label: "Nội dung", type: "textarea", required: true },
  ];
  const values = editing
    ? {
        interactionTypeId: editing.interactionTypeId ?? "",
        message: editing.message ?? "",
      }
    : {};

  const columns: Column<AdminInteraction>[] = [
    {
      head: "Khách",
      cell: (item) => (
        <>
          <div className="cell-main">
            <b>{item.senderFullname || item.senderUsername || "Khách"}</b>
          </div>
          <div className="cell-sub">
            <small>
              {item.senderPhone ? (
                <a href={`tel:${item.senderPhone}`}>{item.senderPhone}</a>
              ) : (
                "Chưa có số điện thoại"
              )}
            </small>
          </div>
        </>
      ),
    },
    {
      head: "Nội dung",
      cell: (item) => (
        <div className="cell-main">
          <b>{item.message || "Chưa có nội dung"}</b>
        </div>
      ),
    },
    {
      head: "Tin đăng",
      cell: (item) =>
        item.propertyId ? (
          <Link to={`/properties/${item.propertyId}`} target="_blank" rel="noreferrer">
            {item.propertyTitle || `Tin #${item.propertyId}`}
          </Link>
        ) : (
          <span>Không gắn tin đăng</span>
        ),
    },
    {
      head: "Loại",
      cell: (item) => (
        <div className="cell-main">
          <b>{item.interactionTypeName || "Chưa phân loại"}</b>
        </div>
      ),
    },
    {
      head: "Ngày",
      cell: (item) => <time>{formatDate(item.createdDate)}</time>,
    },
    {
      head: <span className="sr-only">Thao tác</span>,
      className: "is-actions",
      cell: (item) => (
        <div className="row-actions">
          <button
            type="button"
            className="button button-quiet button-small"
            onClick={() => setForm({ interaction: item })}
          >
            Sửa
          </button>
          {workspace?.admin && (
            <button
              type="button"
              className="button button-quiet button-small"
              onClick={() => setAssigning(item)}
            >
              Giao việc
            </button>
          )}
          <button
            type="button"
            className="button button-quiet button-small"
            onClick={() => {
              setDeleteError("");
              setDeleting(item);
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
    next.delete("title");
    next.delete("interactionTypeId");
    next.delete("page");
    setParams(next);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await adminApi.removeInteraction(deleting.id);
      toast("Đã xóa liên hệ.");
      setDeleting(undefined);
      reload();
    } catch (failure) {
      setDeleteError(failure instanceof Error ? failure.message : "Chưa xóa được liên hệ.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const hasFilter = Boolean(title || interactionTypeId);
  const empty = hasFilter ? (
    <State
      icon={<MessageCircle />}
      title="Không có liên hệ khớp bộ lọc"
      text="Thử đổi tiêu đề tin hoặc loại liên hệ, hoặc xóa bộ lọc để xem tất cả liên hệ."
      action={
        <button type="button" className="button button-secondary" onClick={clearFilters}>
          Xóa bộ lọc
        </button>
      }
    />
  ) : (
    <State
      icon={<MessageCircle />}
      title="Chưa có liên hệ nào"
      text="Liên hệ khách gửi từ tin đăng sẽ xuất hiện ở đây để theo dõi và xử lý."
    />
  );

  return (
    <section className="admin-page">
      <PageHeader title="Liên hệ" description="Theo dõi và cập nhật liên hệ khách gửi từ tin đăng." />
      <form
        className="admin-toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get("title") ?? "").trim();
          const next = new URLSearchParams(params);
          if (value) next.set("title", value);
          else next.delete("title");
          next.delete("page");
          setParams(next);
        }}
      >
        <label>
          Tiêu đề tin
          <input
            key={title}
            name="title"
            type="search"
            defaultValue={title}
            placeholder="Tìm theo tiêu đề tin"
            maxLength={200}
          />
        </label>
        <label>
          Loại liên hệ
          <select
            name="interactionTypeId"
            value={interactionTypeId}
            disabled={types.loading}
            onChange={(event) => {
              const next = new URLSearchParams(params);
              if (event.target.value) next.set("interactionTypeId", event.target.value);
              else next.delete("interactionTypeId");
              next.delete("page");
              setParams(next);
            }}
          >
            <option value="">Tất cả loại liên hệ</option>
            {(types.data ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="button button-secondary">
          Tìm
        </button>
      </form>
      <DataTable
        label="Danh sách liên hệ"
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
          label="Phân trang liên hệ"
        />
      )}
      <FormDialog
        key={editing ? `edit-${editing.id}` : "new"}
        open={Boolean(form)}
        onClose={() => setForm(undefined)}
        title="Sửa liên hệ"
        fields={fields}
        values={values}
        onSubmit={async (data) => {
          if (!editing) return;
          const selectedType = Number(data.get("interactionTypeId"));
          if (!Number.isSafeInteger(selectedType) || selectedType <= 0) {
            throw new Error("Chọn loại liên hệ.");
          }
          const message = String(data.get("message") ?? "").trim();
          if (!message) throw new Error("Nhập nội dung liên hệ.");
          await adminApi.saveInteraction({
            id: editing.id,
            propertyId: editing.propertyId,
            senderId: editing.senderId,
            receiverId: editing.receiverId,
            interactionTypeId: selectedType,
            message,
            status: editing.status,
          });
          toast("Đã lưu liên hệ.");
          reload();
        }}
      />
      <AssignDialog
        target={
          assigning
            ? {
                kind: "interactions",
                id: assigning.id,
                name:
                  assigning.propertyTitle ||
                  assigning.senderFullname ||
                  assigning.senderUsername ||
                  `Liên hệ #${assigning.id}`,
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
        title="Xóa liên hệ?"
        confirmLabel="Xóa"
        busy={deleteBusy}
        error={deleteError}
      >
        <p>
          Xóa liên hệ của <b>{deleting?.senderFullname || deleting?.senderUsername || "khách"}</b>? Thao tác
          này không thể hoàn tác.
        </p>
      </ConfirmDialog>
    </section>
  );
}
