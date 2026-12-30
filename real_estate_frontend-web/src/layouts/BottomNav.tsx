import { Bookmark, Building2, CirclePlus, CircleUserRound, House, List, MessageCircle, MessageCircleQuestion, Search, Users } from "lucide-react";
import { useLocation } from "react-router-dom";
import { NavLink } from "../components/ui/Navigation";
import { useAssistant } from "../features/assistant/context";

/** Trang có hành động riêng ở đáy màn hình thì không hiện thanh này. */
const hidden = (path: string) => /^\/properties\/\d+$/.test(path) || path === "/seller/post" || /^\/seller\/properties\/\d+\/edit$/.test(path);

export function BottomNav({ seller = false }: { seller?: boolean }) {
  const { isOpen, ask } = useAssistant();
  const { pathname } = useLocation();
  if (hidden(pathname)) return null;
  return seller ? (
    <nav className="bottom-nav" aria-label="Điều hướng nhanh">
      <NavLink to="/seller/overview"><Building2 aria-hidden="true" />Tổng quan</NavLink>
      <NavLink to="/seller/properties"><List aria-hidden="true" />Tin đăng</NavLink>
      <NavLink to="/seller/post"><CirclePlus aria-hidden="true" />Đăng tin</NavLink>
      <NavLink to="/seller/customers"><Users aria-hidden="true" />Khách hàng</NavLink>
      <NavLink to="/seller/messages"><MessageCircle aria-hidden="true" />Tin nhắn</NavLink>
    </nav>
  ) : (
    <nav className="bottom-nav" aria-label="Điều hướng nhanh">
      <NavLink to="/" end><House aria-hidden="true" />Trang chủ</NavLink>
      <NavLink to="/properties"><Search aria-hidden="true" />Tìm nhà</NavLink>
      <button type="button" className={isOpen ? "active" : undefined} aria-expanded={isOpen} onClick={() => ask()}>
        <MessageCircleQuestion aria-hidden="true" />Hỏi AI
      </button>
      <NavLink to="/saved"><Bookmark aria-hidden="true" />Đã lưu</NavLink>
      <NavLink to="/account"><CircleUserRound aria-hidden="true" />Tài khoản</NavLink>
    </nav>
  );
}
