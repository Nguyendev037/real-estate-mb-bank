import { Avatar } from "../../components/ui/Avatar";
import { Dialog } from "../../components/ui/Dialog";
import { Pagination } from "../../components/ui/Pagination";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { PageHeader } from "../../components/ui/PageHeader";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, CircleAlert, Mail, Phone, Search, Users, X } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { State } from "../../components/ui/State";
import { useCustomerActivities, useSellerCustomers } from "../../hooks/useSellerCustomers";
import { sellerApi } from "../../services/api/seller/sellerApi";
import type { SellerCustomer } from "../../services/api/seller/customerApi";
import type { Property } from "../../types";
import { formatDate } from "../../utils/format";
import { chatHref } from "../../features/live-chat/api";
import { useChat } from "../../features/live-chat/context";
import { useAppointments } from "../../entities/appointment/useAppointments";
import { AppointmentCard } from "../../entities/appointment/AppointmentCard";

export function SellerCustomers() {
  const chat = useChat();
  const [params, setParams] = useSearchParams();
  const pageValue = Number(params.get("page") || 1);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const status = ["0", "1"].includes(params.get("status") || "") ? params.get("status")! : "";
  const propertyValue = Number(params.get("propertyId"));
  const propertyId = Number.isSafeInteger(propertyValue) && propertyValue > 0 ? String(propertyValue) : "";
  const keyword = params.get("keyword")?.trim() || "";
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  if (propertyId) query.set("propertyId", propertyId);
  if (keyword) query.set("keyword", keyword);
  const customers = useSellerCustomers(query.toString(), chat.revision);
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyRetry, setPropertyRetry] = useState(0);
  const [propertyError, setPropertyError] = useState("");
  const [selection, setSelected] = useState<{ query: string; customer: SellerCustomer } | null>(null);
  const selected = selection?.query === query.toString() ? selection.customer : null;
  const [wide, setWide] = useState(() => window.innerWidth >= 1200);
  const [mobile, setMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    function resize() {
      setWide(window.innerWidth >= 1200);
      setMobile(window.innerWidth < 768);
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    let active = true;
    sellerApi
      .listMyProperties(AbortSignal.timeout(20_000))
      .then((items) => {
        if (active) setProperties(items);
      })
      .catch(() => {
        if (active)
          setPropertyError("Chưa tải được bộ lọc tin đăng. Bạn vẫn có thể tìm khách theo từ khóa và trạng thái.");
      });
    return () => {
      active = false;
    };
  }, [propertyRetry]);
  useEffect(() => {
    if (customers.data && page > Math.max(1, customers.data.totalPages)) {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set("page", String(Math.max(1, customers.data!.totalPages)));
          return next;
        },
        { replace: true },
      );
    }
  }, [customers.data, page, setParams]);

  function pageUrl(nextPage: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(nextPage));
    return `?${next}`;
  }
  const filters = (
    <>
      <label>
        Trạng thái
        <select name="status" defaultValue={status}>
          <option value="">Tất cả</option>
          <option value="1">Cần theo dõi</option>
          <option value="0">Đã hoàn tất</option>
        </select>
      </label>
      <label>
        Tin đăng
        <select name="propertyId" defaultValue={propertyId} disabled={Boolean(propertyError)}>
          <option value="">Tất cả tin đăng</option>
          {properties.map((property) => (
            <option key={property.id} value={property.id}>
              {property.title}
            </option>
          ))}
          {propertyId && !properties.some((property) => String(property.id) === propertyId) && (
            <option value={propertyId}>Tin #{propertyId}</option>
          )}
        </select>
      </label>
    </>
  );
  const detail = selected && (
    <CustomerDetail
      key={`${selected.customerId}:${selected.propertyId}`}
      customer={selected}
      onClose={() => setSelected(null)}
      onCompleted={customers.refresh}
      inline={wide}
    />
  );
  return (
    <div className="customer-page">
      <title>Khách hàng | Nhà Thật</title>
      <PageHeader title="Khách hàng" />
      <form
        key={`${keyword}:${status}:${propertyId}`}
        className="customer-filters"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const next = new URLSearchParams();
          for (const field of ["keyword", "status", "propertyId"]) {
            const value = String(form.get(field) || "").trim();
            if (value) next.set(field, value);
          }
          setSelected(null);
          setParams(next);
        }}
      >
        <label>
          Tìm khách hàng
          <input
            name="keyword"
            type="search"
            maxLength={200}
            defaultValue={keyword}
            placeholder="Tên, email, số điện thoại hoặc tin đăng"
          />
        </label>
        {mobile ? (
          <details open={Boolean(status || propertyId)}>
            <summary>Lọc thêm</summary>
            {filters}
          </details>
        ) : (
          filters
        )}
        <button type="submit" className="button button-primary">
          <Search size={18} aria-hidden="true" /> Tìm
        </button>
      </form>
      {propertyError && (
        <p className="form-error" role="alert">
          <CircleAlert />
          {propertyError}
          <button
            className="text-link"
            onClick={() => {
              setPropertyError("");
              setPropertyRetry((n) => n + 1);
            }}
          >
            Thử lại
          </button>
        </p>
      )}
      <div className="customer-result-summary" role="status">
        {customers.data
          ? `${customers.data.totalItems} lượt khách quan tâm theo từng tin đăng`
          : customers.loading
            ? "Đang tải khách hàng…"
            : "Không tải được danh sách"}
      </div>
      <div className={`customer-workspace${selected ? " has-selection" : ""}`}>
        <section aria-label="Danh sách khách hàng" aria-busy={customers.loading}>
          {customers.loading ? (
            <SkeletonRows />
          ) : customers.error ? (
            <State
              tone="error"
              title="Chưa tải được khách hàng"
              icon={<CircleAlert />}
              text={customers.error}
              action={
                <button className="button button-secondary" onClick={customers.refresh}>
                  Thử lại
                </button>
              }
            />
          ) : customers.data?.content.length ? (
            <div className="customer-list">
              {customers.data.content.map((customer) => {
                const isSelected =
                  selected?.customerId === customer.customerId && selected?.propertyId === customer.propertyId;
                return (
                  <article
                    className={`customer-row${isSelected ? " selected" : ""}`}
                    key={`${customer.customerId}:${customer.propertyId}`}
                  >
                    <div className="customer-row-heading">
                      <button
                        type="button"
                        className="customer-name"
                        aria-expanded={isSelected}
                        aria-controls={isSelected ? "customer-detail" : undefined}
                        onClick={() => setSelected(isSelected ? null : { customer, query: query.toString() })}
                      >
                        <Avatar src={customer.customerAvatar} name={customer.customerFullname || customer.customerUsername} size={36} />
                        {customer.customerFullname || customer.customerUsername}
                      </button>
                      <StatusBadge tone={customer.status === 1 ? "warn" : "neutral"}>
                        {customer.status === 0 ? "Đã hoàn tất" : customer.status === 1 ? "Cần theo dõi" : "Chưa rõ"}
                      </StatusBadge>
                    </div>
                    <Link className="customer-property" to={`/seller/properties/${customer.propertyId}`}>
                      {customer.propertyTitle}
                    </Link>
                    <p className="customer-preview">
                      {customer.latestMessage || customer.latestChannelName || "Đã quan tâm đến tin đăng"}
                    </p>
                    <Link
                      className="button button-secondary button-small"
                      to={chatHref(true, customer.propertyId, customer.customerId)}
                    >
                      Nhắn khách
                    </Link>
                    <div className="customer-row-footer">
                      <span>
                        {customer.latestChannelName || "Tương tác"} · {customer.totalActivities} hoạt động
                      </span>
                      <time>{formatDate(customer.lastActivityAt)}</time>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : keyword || status || propertyId ? (
            <State
              icon={<Users />}
              title="Không có khách khớp bộ lọc"
              text="Thử đổi từ khóa hoặc trạng thái."
              action={
                <Link className="button button-secondary" to="/seller/customers">
                  Xóa bộ lọc
                </Link>
              }
            />
          ) : (
            <State
              icon={<Users />}
              title="Chưa có khách quan tâm"
              text="Khi có người nhắn hoặc đặt lịch xem, họ sẽ xuất hiện ở đây."
              action={
                <Link className="button button-secondary" to="/seller/properties">
                  Xem tin đăng
                </Link>
              }
            />
          )}
        </section>
        {wide ? (
          detail
        ) : (
          <Dialog
            open={!!selected}
            side="right"
            title={selected?.customerFullname || selected?.customerUsername || "Chi tiết khách hàng"}
            onClose={() => setSelected(null)}
          >
            {detail}
          </Dialog>
        )}
      </div>
      {customers.data && (
        <Pagination
          page={page}
          totalPages={customers.data.totalPages}
          hrefFor={pageUrl}
          label="Phân trang khách hàng"
        />
      )}
    </div>
  );
}

function CustomerDetail({
  inline,
  customer,
  onClose,
  onCompleted,
}: {
  inline: boolean;
  customer: SellerCustomer;
  onClose: () => void;
  onCompleted: () => void;
}) {
  const chat = useChat();
  const detail = useCustomerActivities(customer, onCompleted, chat.revision);
  const appointments = useAppointments(customer.propertyId, customer.customerId, chat.revision);
  const waitingForCustomer = appointments.data?.some((appointment) => appointment.status === "PENDING");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <section className="customer-detail" id="customer-detail" aria-label={`Chi tiết ${customer.customerFullname}`}>
      {inline && (
        <div className="customer-detail-heading">
          <h2 ref={heading} tabIndex={-1}>
            {customer.customerFullname || customer.customerUsername}
          </h2>
          <button type="button" className="icon-button" aria-label="Đóng chi tiết khách hàng" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
      )}
      <Link className="customer-property" to={`/seller/properties/${customer.propertyId}`}>
        {customer.propertyTitle}
      </Link>
      <Link className="button button-secondary full" to={chatHref(true, customer.propertyId, customer.customerId)}>
        Mở cuộc trò chuyện
      </Link>
      <div className="customer-contacts">
        {customer.customerPhone && (
          <a href={`tel:${customer.customerPhone}`}>
            <Phone size={16} aria-hidden="true" />
            {customer.customerPhone}
          </a>
        )}
        {customer.customerEmail && (
          <a href={`mailto:${customer.customerEmail}`}>
            <Mail size={16} aria-hidden="true" />
            {customer.customerEmail}
          </a>
        )}
        {!customer.customerPhone && !customer.customerEmail && <p>Khách hàng chưa cung cấp thông tin liên hệ.</p>}
      </div>
      <h3>Lịch hẹn xem bất động sản</h3>
      {appointments.loading ? (
        <SkeletonRows count={2} />
      ) : appointments.error ? (
        <div role="alert">
          <p className="form-error">
            <CircleAlert />
            {appointments.error}
          </p>
          <button type="button" className="text-link" onClick={appointments.refresh}>
            Thử lại
          </button>
        </div>
      ) : appointments.data?.length ? (
        <div className="customer-appointments">
          {appointments.data.map((appointment) => (
            <AppointmentCard key={appointment.id} appointment={appointment} />
          ))}
        </div>
      ) : (
        <p>Chưa có lịch hẹn.</p>
      )}
      <h3>Lịch sử tương tác</h3>
      {detail.loading ? (
        <SkeletonRows count={2} />
      ) : detail.error ? (
        <div role="alert">
          <p className="form-error">
            <CircleAlert />
            {detail.error}
          </p>
          <button className="button button-secondary" onClick={detail.retry}>
            Thử lại
          </button>
        </div>
      ) : detail.data?.length ? (
        <ol className="customer-timeline">
          {detail.data.map((activity) => (
            <li key={activity.id}>
              <div>
                <strong>{activity.interactionTypeName || "Tương tác"}</strong>
                <time>{formatDate(activity.createdDate)}</time>
              </div>
              <p>{activity.message || "Không có nội dung bổ sung."}</p>
              <small>{activity.status === 0 ? "Đã hoàn tất" : "Chưa hoàn tất"}</small>
            </li>
          ))}
        </ol>
      ) : (
        <p>Chưa có lịch sử tương tác.</p>
      )}
      {detail.actionError && (
        <p className="form-error" role="alert">
          <CircleAlert />
          {detail.actionError}
        </p>
      )}
      {detail.completed && (
        <p className="customer-success" role="status">
          <Check size={18} aria-hidden="true" /> Đã đánh dấu hoàn tất hỗ trợ.
        </p>
      )}
      <LoadingButton
        className="button button-primary full"
        loading={detail.saving}
        loadingLabel="Đang cập nhật…"
        disabled={
          !detail.canComplete ||
          detail.loading ||
          appointments.loading ||
          Boolean(appointments.error) ||
          waitingForCustomer
        }
        onClick={() => void detail.complete()}
      >
        Hoàn tất hỗ trợ
      </LoadingButton>
      <p className="customer-note">
        {waitingForCustomer
          ? "Còn lịch hẹn đang chờ khách phản hồi."
          : "Đánh dấu các yêu cầu liên hệ và lịch hẹn đã xác nhận của khách trên tin này là hoàn tất."}
      </p>
    </section>
  );
}
