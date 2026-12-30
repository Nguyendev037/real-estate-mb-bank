import { Building2, ChevronLeft, CirclePlus, List, MessageCircle, MessageCircleQuestion, Users } from "lucide-react";
import { Link, NavLink } from "../components/ui/Navigation";
import { RouteContent } from "../components/ui/RouteContent";
import { Logo } from "../components/brand/Logo";
import { useAssistant } from "../features/assistant/context";
import { ChatNotifications } from "../features/live-chat/ChatNotifications";
import { BottomNav } from "./BottomNav";

const sellerNavigation = [
  { to: "/seller/overview", label: "Tổng quan", icon: Building2 },
  { to: "/seller/properties", label: "Tin đăng", icon: List },
  { to: "/seller/post", label: "Đăng tin mới", icon: CirclePlus },
  { to: "/seller/customers", label: "Khách hàng", icon: Users },
  { to: "/seller/messages", label: "Tin nhắn", icon: MessageCircle },
];

export function SellerLayout() {
  const assistant = useAssistant();
  return (
    <div className="seller-shell">
      <a className="skip-link" href="#main">Tới nội dung chính</a>
      <aside className="seller-sidebar">
        <Logo />
        <nav aria-label="Khu vực người bán">
          {sellerNavigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}>
              {({ isActive }) => <>
                {isActive && <span className="seller-nav-indicator" aria-hidden="true" />}
                <span className="seller-nav-content" style={{ viewTransitionName: `seller-nav-${to.split("/").at(-1)}` }}>
                  <Icon aria-hidden="true" /><span className="seller-nav-label">{label}</span>
                </span>
              </>}
            </NavLink>
          ))}
        </nav>
        <div className="seller-sidebar-end">
          <button type="button" className="seller-ask" aria-expanded={assistant.isOpen} onClick={() => assistant.ask()}>
            <MessageCircleQuestion aria-hidden="true" /> Hỏi trợ lý AI
          </button>
          <Link className="back-link" to="/"><ChevronLeft aria-hidden="true" /> Trang tìm nhà</Link>
        </div>
      </aside>
      <main className="seller-main" id="main" tabIndex={-1}>
        <div className="seller-chat-tools"><ChatNotifications /></div>
        <RouteContent />
      </main>
      <BottomNav seller />
    </div>
  );
}
