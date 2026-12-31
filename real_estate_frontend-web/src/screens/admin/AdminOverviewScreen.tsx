import { useState } from "react";
import type { CSSProperties } from "react";
import { ClipboardCheck } from "lucide-react";
import { Navigate } from "react-router-dom";
import { PropertyImage } from "../../components/property/PropertyImage";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { State } from "../../components/ui/State";
import { useWorkspace } from "../../features/admin/workspace";
import { useLoad } from "../../hooks/useLoad";
import { useRole } from "../../hooks/useRole";
import { adminApi } from "../../services/api/admin/adminApi";
import type { StatKind } from "../../services/api/admin/adminApi";
import { formatPrice } from "../../utils/format";
import { waitingFor } from "../../utils/waiting";

const THIS_YEAR = new Date().getFullYear();
const kinds: { kind: StatKind; label: string; unit: string }[] = [
  { kind: "properties", label: "Tin đăng", unit: "tin" },
  { kind: "users", label: "Tài khoản", unit: "tài khoản" },
  { kind: "interactions", label: "Liên hệ", unit: "liên hệ" },
];
const count = (value?: number) => value?.toLocaleString("vi-VN") ?? "…";

export function AdminOverviewScreen() {
  // Nhân viên không có trang tổng quan: vào thẳng việc của mình.
  return useRole() === "ROLE_ADMIN" ? <Overview /> : <Navigate to="/admin/review" replace />;
}

function Overview() {
  const { workspace } = useWorkspace();
  const overview = useLoad("admin-overview", adminApi.overview);
  const waiting = useLoad("admin-oldest", () => adminApi.properties({ status: "Chờ duyệt", oldestFirst: true, size: 5 }));
  const firstName = workspace?.name.trim().split(/\s+/).at(-1);
  return (
    <section className="admin-page">
      <PageHeader title={firstName ? `Chào ${firstName}` : "Tổng quan"}
        description={workspace ? workspace.waiting ? `Có ${workspace.waiting} tin đang chờ bạn duyệt.` : "Không có tin nào chờ duyệt." : undefined}
        action={<Link className="button button-primary" to="/admin/review"><ClipboardCheck aria-hidden="true" />Duyệt tin</Link>} />
      <dl className="admin-counts">
        <div><dt>Chờ duyệt</dt><dd>{count(workspace?.waiting)}</dd></div>
        <div><dt>Đang hiển thị</dt><dd>{count(overview.data?.live)}</dd></div>
        <div><dt>Tài khoản hoạt động</dt><dd>{count(overview.data?.users)}</dd></div>
        <div><dt>Lượt liên hệ</dt><dd>{count(overview.data?.interactions)}</dd></div>
      </dl>
      {overview.error && <p className="form-error" role="alert">{overview.error}</p>}
      <div className="admin-columns">
        <section className="admin-panel" aria-labelledby="oldest-title">
          <header><h2 id="oldest-title">Chờ lâu nhất</h2></header>
          {waiting.data?.items.length ? (
            <ul className="wait-list">
              {waiting.data.items.map((item) => (
                <li key={item.id}><Link to={`/admin/review?id=${item.id}`}>
                  <span className="review-thumb"><PropertyImage src={item.images?.[0] ?? item.image} alt="" loading="lazy" /></span>
                  <span><b>{item.title}</b><small>{formatPrice(item)}</small></span>
                  <small>{waitingFor(item.createdDate)}</small>
                </Link></li>
              ))}
            </ul>
          ) : waiting.data ? <State icon={<ClipboardCheck />} title="Đã duyệt hết" text="Tin mới gửi lên sẽ hiện ở đây." /> : <div className="skeleton-block is-table" role="status" aria-label="Đang tải" />}
        </section>
        <QuarterChart />
      </div>
    </section>
  );
}

/** Một chuỗi số theo quý: một màu, số nằm trên cột, không cần chú giải. */
function QuarterChart() {
  const [kind, setKind] = useState<StatKind>("properties");
  const [year, setYear] = useState(THIS_YEAR);
  const { data, error } = useLoad(`stats-${kind}-${year}`, () => adminApi.stats(kind, year));
  const values = data?.data ?? [0, 0, 0, 0];
  const top = Math.max(...values, 1);
  const unit = kinds.find((item) => item.kind === kind)?.unit;
  return (
    <section className="admin-panel" aria-labelledby="chart-title">
      <header>
        <h2 id="chart-title">Mới theo quý</h2>
        <select aria-label="Năm" value={year} onChange={(event) => setYear(Number(event.target.value))}>
          {[0, 1, 2].map((back) => <option key={back} value={THIS_YEAR - back}>{THIS_YEAR - back}</option>)}
        </select>
      </header>
      <div className="segmented" role="group" aria-label="Loại số liệu">
        {kinds.map((item) => <button key={item.kind} type="button" aria-pressed={item.kind === kind} onClick={() => setKind(item.kind)}>{item.label}</button>)}
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : (
        <ul className="quarter-bars">
          {values.map((value, index) => (
            <li key={index} title={`Quý ${index + 1}/${year}: ${value.toLocaleString("vi-VN")} ${unit}`}>
              <b>{value.toLocaleString("vi-VN")}</b><i style={{ "--share": value / top } as CSSProperties} data-empty={value === 0 || undefined} /><span>Quý {index + 1}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
