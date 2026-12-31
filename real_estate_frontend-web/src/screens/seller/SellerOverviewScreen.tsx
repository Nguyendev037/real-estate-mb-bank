import { Avatar } from "../../components/ui/Avatar";
import { Users } from "lucide-react";
import { useChat } from "../../features/live-chat/context";
import { useSellerOverview } from "../../hooks/useSellerOverview";
import { formatDate } from "../../utils/format";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { CircleAlert, House, Plus } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { Link } from "../../components/ui/Navigation";
import { SellerListings } from "../../features/seller-tools/SellerListings";

const post = (
  <Link className="button button-primary" to="/seller/post">
    <Plus /> Đăng tin mới
  </Link>
);

export function SellerOverview() {
  const { data, loading, error, refresh } = useSellerOverview();
  const chat = useChat();
  const unread = chat.conversations.filter(chat.unread).length;
  return (
    <div className="seller-overview">
      <title>Tổng quan | Nhà Thật</title>
      <PageHeader title="Tổng quan" action={post} />
      {loading ? (
        <SkeletonRows />
      ) : error ? (
        <State
          tone="error"
          icon={<CircleAlert />}
          title="Chưa tải được tổng quan"
          text={error}
          action={
            <button className="button button-secondary" onClick={refresh}>
              Thử lại
            </button>
          }
        />
      ) : !data?.totalProperties ? (
        <State
          icon={<House />}
          title="Bạn chưa đăng tin nào"
          text="Tin được nhân viên duyệt trước khi hiển thị. Chuẩn bị giá, diện tích, địa chỉ và ảnh thật của bất động sản."
          action={
            <Link className="button button-primary" to="/seller/post">
              Đăng tin đầu tiên
            </Link>
          }
        />
      ) : (
        <>
          <h2>Việc cần làm</h2>
          <div className="seller-tasks">
            {data.rejectedProperties > 0 && (
              <Link to="/seller/properties?status=rejected">
                {data.rejectedProperties} tin bị từ chối, cần sửa rồi gửi lại
              </Link>
            )}
            {data.waitingCustomers > 0 && (
              <Link to="/seller/customers?status=1">{data.waitingCustomers} lượt khách cần theo dõi</Link>
            )}
            {unread > 0 && <Link to="/seller/messages">{unread} cuộc trò chuyện chưa đọc</Link>}
            {!data.rejectedProperties && !data.waitingCustomers && !unread && <p>Không có việc nào đang chờ bạn.</p>}
          </div>
          <dl className="seller-metrics">
            <div>
              <dt>Đang hiển thị</dt>
              <dd>{data.publishedProperties}</dd>
            </div>
            <div>
              <dt>Chờ duyệt</dt>
              <dd>{data.pendingProperties}</dd>
            </div>
            <div>
              <dt>Bị từ chối</dt>
              <dd>{data.rejectedProperties}</dd>
            </div>
            <div>
              <dt>Lượt khách quan tâm</dt>
              <dd>{data.totalCustomers}</dd>
            </div>
          </dl>
          <header>
            <h2>Khách quan tâm gần đây</h2>
            <Link className="text-link" to="/seller/customers">
              Xem tất cả khách
            </Link>
          </header>
          {data.recentCustomers.length ? (
            <div className="overview-customers">
              {data.recentCustomers.map((customer) => (
                <article key={`${customer.customerId}:${customer.propertyId}`}>
                  <Avatar src={customer.customerAvatar} name={customer.customerFullname || customer.customerUsername} />
                  <div>
                    <h3>
                      <Link
                        to={`/seller/customers?propertyId=${customer.propertyId}&keyword=${encodeURIComponent(customer.customerUsername)}`}
                      >
                        {customer.customerFullname || customer.customerUsername}
                      </Link>
                    </h3>
                    <p>{customer.propertyTitle}</p>
                    <small>
                      {customer.latestChannelName || "Tương tác"} · {formatDate(customer.lastActivityAt)}
                    </small>
                  </div>
                  <StatusBadge tone={customer.status === 0 ? "neutral" : "warn"}>
                    {customer.status === 0 ? "Đã hoàn tất" : "Cần theo dõi"}
                  </StatusBadge>
                </article>
              ))}
            </div>
          ) : (
            <State
              icon={<Users />}
              title="Chưa có khách quan tâm"
              text="Khi có người nhắn hoặc đặt lịch xem, họ sẽ xuất hiện ở đây."
            />
          )}
          <header>
            <h2>Tin gần đây</h2>
            <Link className="text-link" to="/seller/properties">
              Xem tất cả tin
            </Link>
          </header>
          <SellerListings items={data.recentProperties} refresh={refresh} />
        </>
      )}
    </div>
  );
}
