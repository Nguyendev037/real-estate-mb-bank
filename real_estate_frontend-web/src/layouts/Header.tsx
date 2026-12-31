import { useEffect, useRef, useState } from "react";
import { Bookmark, CircleUserRound, Menu, MessageCircleQuestion, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Link, NavLink } from "../components/ui/Navigation";
import { accountApi } from "../services/api/account/accountApi";
import { session } from "../services/api/core/session";
import { favoriteApi } from "../services/api/favorite/favoriteApi";
import { Logo } from "../components/brand/Logo";
import { useAuthenticated } from "../hooks/useAuthenticated";
import { useRole, worksInAdmin } from "../hooks/useRole";
import type { UserProfile } from "../types";
import { ChatNotifications } from "../features/live-chat/ChatNotifications";
import { useAssistant } from "../features/assistant/context";

export function Header() {
  const [open, setOpen] = useState(false);
  const [profileState, setProfileState] = useState<{
    token: string;
    profile: UserProfile | null;
  } | null>(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const [profileVersion, setProfileVersion] = useState(0);
  const menuButton = useRef<HTMLButtonElement>(null);
  const assistant = useAssistant();
  const authenticated = useAuthenticated();
  const role = useRole();
  const location = useLocation();
  const propertyType = new URLSearchParams(location.search).get("typeId");
  const currentToken = session.token || "";
  const profile = profileState?.token === currentToken ? profileState.profile : null;

  function closeNavigation() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    const refresh = () => setProfileVersion((version) => version + 1);
    window.addEventListener("profile-change", refresh);
    return () => window.removeEventListener("profile-change", refresh);
  }, []);

  useEffect(() => {
    if (!authenticated) {
      return;
    }

    let active = true;
    const token = session.token || "";
    favoriteApi.list().catch(() => {});
    accountApi.getProfile()
      .then((user) => {
        if (active) {
          setProfileState({ token, profile: user });
        }
      })
      .catch(() => {
        if (active) setProfileState({ token, profile: null });
      });

    return () => {
      active = false;
    };
  }, [authenticated, profileVersion]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav id="main-nav" className={open ? "main-nav is-open" : "main-nav"} aria-label="Điều hướng chính">
          {[["1", "Mua"], ["2", "Thuê"]].map(([type, label]) => {
            const active = location.pathname === "/properties" && propertyType === type;
            return (
              <Link key={type} to={`/properties?typeId=${type}`} className={active ? "active" : undefined}
                aria-current={active ? "page" : undefined} onClick={closeNavigation}>{label}</Link>
            );
          })}
          <NavLink to="/seller/overview" onClick={closeNavigation}>Người bán</NavLink>
          <NavLink to="/gioi-thieu" onClick={closeNavigation}>Giới thiệu</NavLink>
          <NavLink to="/faq" onClick={closeNavigation}>Hỗ trợ</NavLink>
          {worksInAdmin(role) && <Link to="/admin" onClick={closeNavigation}>Quản trị</Link>}
        </nav>
        <div className="header-actions">
          <button type="button" className="button button-small button-secondary ask-button"
            aria-expanded={assistant.isOpen} onClick={() => assistant.ask()}>
            <MessageCircleQuestion aria-hidden="true" /> Hỏi trợ lý AI
          </button>
          <NavLink className="icon-button saved-link" to="/saved" aria-label="Tin đã lưu" title="Tin đã lưu">
            <Bookmark aria-hidden="true" />
          </NavLink>
          <ChatNotifications />
          {authenticated ? (
            <Link
              className="account-link"
              to="/account"
              aria-label={profile?.username ? `Tài khoản của ${profile.username}` : "Tài khoản"}
              title={profile?.username}
            >
              <span className="account-avatar" aria-hidden="true">
                {profile?.avatar && profile.avatar !== failedAvatarUrl ? (
                  <img src={profile.avatar} alt="" width={32} height={32}
                    onError={() => setFailedAvatarUrl(profile.avatar || "")} />
                ) : (
                  <CircleUserRound />
                )}
              </span>
              <span className="account-username">{profile?.username || "Tài khoản"}</span>
            </Link>
          ) : (
            <Link className="button button-small button-ink" to="/login">Đăng nhập</Link>
          )}
          <button ref={menuButton} type="button" className="icon-button menu-button" onClick={() => setOpen(!open)}
            aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Đóng menu" : "Mở menu"}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
