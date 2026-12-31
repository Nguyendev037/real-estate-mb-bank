import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { State } from "../../components/ui/State";

export interface Column<T> { head: ReactNode; cell: (row: T) => ReactNode; className?: string }

/** Trên điện thoại mỗi hàng thành một thẻ (admin.css), nên giữ role để trình đọc màn hình vẫn hiểu là bảng. */
export function DataTable<T extends { id: number }>({ label, columns, rows, loading, error, onRetry, empty }: {
  label: string;
  columns: Column<T>[];
  rows?: T[];
  loading: boolean;
  error?: string;
  onRetry: () => void;
  empty: ReactNode;
}) {
  if (error) {
    return <State tone="error" icon={<CircleAlert />} title="Chưa tải được dữ liệu" text={error}
      action={<button type="button" className="button button-secondary" onClick={onRetry}>Thử lại</button>} />;
  }
  if (!rows) return <div className="skeleton-block is-table" role="status" aria-label="Đang tải" />;
  if (!rows.length) return empty;
  return (
    <div className="admin-table is-list" data-scroll-x aria-busy={loading} tabIndex={0} role="region" aria-label={label}>
      <table role="table">
        <thead role="rowgroup"><tr role="row">{columns.map((column, index) => <th key={index} role="columnheader" scope="col" className={column.className}>{column.head}</th>)}</tr></thead>
        <tbody role="rowgroup">{rows.map((row) => <tr key={row.id} role="row">{columns.map((column, index) => <td key={index} role="cell" className={column.className} data-label={typeof column.head === "string" ? column.head : undefined}>{column.cell(row)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
