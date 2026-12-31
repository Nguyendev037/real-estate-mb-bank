import { Avatar } from "../../components/ui/Avatar";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { CircleAlert } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { MessageCircle } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { useChat } from "../../features/live-chat/context";
import { chatHref, conversationKey } from "../../features/live-chat/api";
import { ConversationPanel } from "../../features/live-chat/ConversationPanel";

export function MessagesPage({ seller = false }: { seller?: boolean }) {
  const chat = useChat();
  const [params] = useSearchParams();
  const propertyId = Number(params.get("propertyId"));
  const partnerId = Number(params.get("partnerId"));
  const selected =
    Number.isSafeInteger(propertyId) && propertyId > 0 && Number.isSafeInteger(partnerId) && partnerId > 0;
  return (
    <div className={`messages-page${seller ? "" : " container page-space"}`}>
      <title>Tin nhắn | Nhà Thật</title>
      <PageHeader title="Tin nhắn" />
      <div className={`messages-workspace${selected ? " has-conversation" : ""}`}>
        <aside className="conversation-list" aria-label="Cuộc trò chuyện">
          <h2>Cuộc trò chuyện</h2>
          {chat.error && (
            <State
              tone="error"
              icon={<CircleAlert />}
              title="Chưa tải được cuộc trò chuyện"
              text={chat.error}
              action={
                <button className="text-link" onClick={chat.refresh}>
                  Thử lại
                </button>
              }
            />
          )}
          {chat.loading ? (
            <SkeletonRows />
          ) : chat.conversations.length ? (
            <ul>
              {chat.conversations.map((c) => (
                <li key={conversationKey(c.propertyId, c.partnerId)}>
                  <Link
                    aria-current={
                      selected && c.propertyId === propertyId && c.partnerId === partnerId ? "page" : undefined
                    }
                    to={chatHref(seller, c.propertyId, c.partnerId)}
                  >
                    <Avatar src={c.partnerAvatar} name={c.partnerFullname} />
                    <strong>
                      {c.partnerFullname}
                      {chat.unread(c) && <span className="conversation-unread">Chưa đọc</span>}
                    </strong>
                    <span>{c.propertyTitle}</span>
                    <small>{c.lastMessage}</small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            !chat.error && <p>Chưa có cuộc trò chuyện. Mở tin nhắn từ một tin bất động sản để bắt đầu.</p>
          )}
        </aside>
        {selected ? (
          <ConversationPanel
            key={conversationKey(propertyId, partnerId)}
            propertyId={propertyId}
            partnerId={partnerId}
            seller={seller}
          />
        ) : (
          <section className="conversation-empty">
            <MessageCircle size={40} aria-hidden="true" />
            <h2>Chọn cuộc trò chuyện</h2>
            <p>Mỗi khách hàng và tin đăng có lịch sử trao đổi riêng.</p>
          </section>
        )}
      </div>
    </div>
  );
}
