import { Avatar } from "../../components/ui/Avatar";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { useEffect, useRef } from "react";
import { CircleAlert, MessageCircle } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { useChat } from "./context";
import { chatHref } from "./api";

export function ChatNotifications() {
  const chat = useChat();
  const location = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(event: Event) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) menu.current?.removeAttribute("open");
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  if (!chat.profile) return null;
  const count = chat.conversations.filter(chat.unread).length;
  const seller = location.pathname.startsWith("/seller");
  return (
    <details
      className="chat-notifications"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          menu.current?.removeAttribute("open");
          menu.current?.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={`Tin nhắn${count ? `, ${count} cuộc trò chuyện chưa đọc` : ""}`}>
        <MessageCircle size={21} aria-hidden="true" />
        {count > 0 && <span className="chat-unread-count">{count > 99 ? "99+" : count}</span>}
      </summary>
      <div className="chat-notification-panel">
        <div className="chat-notification-heading">
          <h2>Tin nhắn</h2>
          <Link to={seller ? "/seller/messages" : "/messages"} onClick={() => menu.current?.removeAttribute("open")}>
            Xem tất cả
          </Link>
        </div>
        {!chat.connected && <p className="chat-connection-note">Đang kết nối lại. Bạn vẫn gửi được tin nhắn.</p>}
        {chat.error ? (
          <div role="alert">
            <p className="form-error">
              <CircleAlert />
              {chat.error}
            </p>
            <button className="text-link" onClick={chat.refresh}>
              Thử lại
            </button>
          </div>
        ) : chat.loading ? (
          <SkeletonRows count={2} />
        ) : !chat.conversations.length ? (
          <p>Chưa có tin nhắn. Các cuộc trò chuyện mới sẽ xuất hiện ở đây.</p>
        ) : (
          <ul>
            {[...chat.conversations]
              .sort((a, b) => Number(chat.unread(b)) - Number(chat.unread(a)))
              .slice(0, 10)
              .map((c) => (
                <li key={`${c.propertyId}:${c.partnerId}`}>
                  <Link
                    className={chat.unread(c) ? "is-unread" : ""}
                    to={chatHref(seller, c.propertyId, c.partnerId)}
                    onClick={() => menu.current?.removeAttribute("open")}
                  >
                    <Avatar src={c.partnerAvatar} name={c.partnerFullname} size={36} />
                    <span>
                      <strong>{c.partnerFullname}</strong>
                      <span>{c.propertyTitle}</span>
                      <span className="chat-notification-preview">{c.lastMessage}</span>
                      {chat.unread(c) && <small>Chưa đọc</small>}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        )}
      </div>
    </details>
  );
}
