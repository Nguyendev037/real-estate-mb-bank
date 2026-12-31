import { useMemo, useState } from "react";
import { Building2, CalendarDays, ChevronDown, ClipboardCheck, ExternalLink, FolderTree, House, LayoutDashboard, LogOut, Menu, MessageSquareText, UserRound, Users, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../components/brand/Logo";
import { Avatar } from "../components/ui/Avatar";
import { Link, NavLink } from "../components/ui/Navigation";
import { RouteContent } from "../components/ui/RouteContent";
import { State } from "../components/ui/State";
import { catalogs } from "../features/admin/catalogs";
import { WorkspaceContext } from "../features/admin/workspace";
import { useLoad } from "../hooks/useLoad";
import { useRole, worksInAdmin } from "../hooks/useRole";
import { adminApi } from "../services/api/admin/adminApi";
import type { TodayShift, Workspace } from "../services/api/admin/adminApi";
import { session } from "../services/api/core/session";
import "../styles/admin.css";

interface NavItem { to: string; label: string; icon: LucideIcon; adminOnly?: boolean; counted?: boolean; end?: boolean }

const main: NavItem[] = [
  { to: "/admin", label: "Tổng quan", icon: LayoutDashboard, adminOnly: true, end: true },
  { to: "/admin/review", label: "Duyệt tin", icon: ClipboardCheck, counted: true },
  { to: "/admin/properties", label: "Tin đăng", icon: Building2 },
  { to: "/admin/interactions", label: "Liên hệ", icon: MessageSquareText },
];
const team: NavItem[] = [
  { to: "/admin/staff", label: "Nhân viên", icon: Users, adminOnly: true },
  { to: "/admin/schedule", label: "Lịch trực", icon: CalendarDays },
  { to: "/admin/users", label: "Tài khoản", icon: UserRound, adminOnly: true },
];

const clock = (time: string) => time.slice(0, 5);
/** Tên tab trình duyệt lấy theo mục menu đang đứng. */
const pageTitle = (pathname: string) => {
  const places = [...main, ...team, ...catalogs.map(({ kind, title }) => ({ to: `/admin/catalogs/${kind}`, label: title }))];
  return places.filter(({ to }) => pathname.startsWith(to)).sort((a, b) => b.to.length - a.to.length)[0]?.label ?? "Quản trị";
};

export function AdminLayout() {
  const role = useRole();
  if (!worksInAdmin(role)) {
    return (
      <main className="admin-denied" id="main">
        <Logo />
        <State icon={<House />} title="Tài khoản này không vào được trang quản trị"
          text="Khu vực này dành cho quản trị viên và nhân viên của Nhà Thật."
          action={<Link className="button button-primary" to="/">Về trang tìm nhà</Link>} />
      </main>
    );
  }
  return <AdminShell admin={role === "ROLE_ADMIN"} />;
}

function AdminShell({ admin }: { admin: boolean }) {
  const { pathname } = useLocation();
  const [openAt, setOpenAt] = useState<string>();
  const { data, reload } = useLoad("admin-workspace", adminApi.workspace);
  const value = useMemo(() => ({ workspace: data, refresh: reload }), [data, reload]);
  // Ngăn kéo trên điện thoại chỉ mở cho đúng trang đang đứng, nên chuyển trang là tự đóng.
  const open = openAt === pathname;
  return (
    <WorkspaceContext value={value}>
      <title>{`${pageTitle(pathname)} | Quản trị Nhà Thật`}</title>
      <div className="admin-shell" data-menu={open ? "open" : undefined}>
        <a className="skip-link" href="#main">Tới nội dung chính</a>
        <header className="admin-topbar">
          <button type="button" className="icon-button" aria-label="Mở menu" aria-expanded={open} onClick={() => setOpenAt(pathname)}><Menu aria-hidden="true" /></button>
          <Logo />
        </header>
        {open && <button type="button" className="admin-scrim" aria-label="Đóng menu" onClick={() => setOpenAt(undefined)} />}
        <aside className="admin-sidebar" onKeyDown={(event) => { if (event.key === "Escape") setOpenAt(undefined); }}>
          <div className="admin-brand">
            <Logo /><span>Quản trị</span>
            <button type="button" className="icon-button admin-close" aria-label="Đóng menu" onClick={() => setOpenAt(undefined)}><X aria-hidden="true" /></button>
          </div>
          <nav aria-label="Quản trị">
            <NavGroup items={main} admin={admin} waiting={data?.waiting} />
            <p className="admin-nav-title">Đội ngũ</p>
            <NavGroup items={team} admin={admin} />
            {admin && (
              <details className="admin-nav-more" open={pathname.startsWith("/admin/catalogs") || undefined}>
                <summary className="admin-nav-link"><FolderTree aria-hidden="true" />Danh mục<ChevronDown className="admin-chevron" aria-hidden="true" /></summary>
                {catalogs.map(({ kind, title }) => <NavLink key={kind} className="admin-nav-link" to={`/admin/catalogs/${kind}`}>{title}</NavLink>)}
              </details>
            )}
          </nav>
          <Duty today={data?.today} admin={admin} />
          <Account workspace={data} admin={admin} />
        </aside>
        <main className="admin-main" id="main" tabIndex={-1}><RouteContent /></main>
      </div>
    </WorkspaceContext>
  );
}

function NavGroup({ items, admin, waiting }: { items: NavItem[]; admin: boolean; waiting?: number }) {
  return items.filter((item) => admin || !item.adminOnly).map(({ to, label, icon: Icon, end, counted }) => (
    <NavLink key={to} className="admin-nav-link" to={to} end={end}>
      <Icon aria-hidden="true" />{label}
      {counted && Boolean(waiting) && <span className="admin-nav-count" aria-label={`${waiting} tin chờ duyệt`}>{waiting}</span>}
    </NavLink>
  ));
}

/** Nửa dưới menu: ai đang trực, lấy từ lịch thật của tuần này. */
function Duty({ today, admin }: { today?: TodayShift[]; admin: boolean }) {
  if (!today) return <div className="admin-duty is-loading" aria-hidden="true" />;
  return (
    <section className="admin-duty" aria-labelledby="duty-title">
      <h2 id="duty-title">Trực hôm nay</h2>
      {today.map((shift) => (
        <div key={shift.start} data-current={shift.current || undefined}>
          <p>{clock(shift.start)}–{clock(shift.end)}{shift.current && <span>Đang trực</span>}</p>
          {shift.people.length ? (
            <ul>{shift.people.map((person) => <li key={person.name}><Avatar name={person.name} size={24} /><span>{person.name}</span>{person.self && <b>Bạn</b>}</li>)}</ul>
          ) : admin ? <Link to="/admin/staff">Chưa có ai, xếp lịch ngay</Link> : <p>Chưa có ai trực ca này.</p>}
        </div>
      ))}
      {!today.length && <p>Tuần này chưa xếp lịch.</p>}
    </section>
  );
}

function Account({ workspace, admin }: { workspace?: Workspace; admin: boolean }) {
  const navigate = useNavigate();
  return (
    <div className="admin-account">
      <Avatar src={workspace?.avatar} name={workspace?.name} size={36} />
      <p><b>{workspace?.name ?? "Đang tải"}</b><small>{admin ? "Quản trị viên" : "Nhân viên"}</small></p>
      <Link className="icon-button" to="/" aria-label="Mở trang tìm nhà" title="Mở trang tìm nhà"><ExternalLink aria-hidden="true" /></Link>
      <button type="button" className="icon-button" aria-label="Đăng xuất" title="Đăng xuất" onClick={() => { session.clear(); navigate("/login"); }}><LogOut aria-hidden="true" /></button>
    </div>
  );
}
