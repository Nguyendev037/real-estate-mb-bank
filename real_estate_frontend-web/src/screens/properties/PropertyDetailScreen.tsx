import { Avatar } from "../../components/ui/Avatar";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUp, Building2, ChevronLeft, CircleAlert, Phone, Share2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { Price } from "../../components/property/Price";
import { PropertyRow } from "../../components/property/PropertyCard";
import { PropertyGallery } from "../../components/property/PropertyGallery";
import { SaveButton } from "../../components/property/SaveButton";
import { SkeletonBlock } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import { AppointmentForm } from "../../entities/appointment/AppointmentForm";
import { useCatalog } from "../../entities/need/useCatalog";
import { recentStore } from "../../entities/property/recentStore";
import { useAssistant } from "../../features/assistant/context";
import { CompareToggle } from "../../features/compare/CompareToggle";
import { useChat } from "../../features/live-chat/context";
import { PropertyChat } from "../../features/live-chat/PropertyChat";
import { LoanEstimate } from "../../features/search/LoanEstimate";
import { MoveInEstimate } from "../../features/search/MoveInEstimate";
import { NeedMatch } from "../../features/search/NeedMatch";
import { ListingReviewCard } from "../../features/seller-tools/ListingReviewCard";
import { usePropertyDetail } from "../../hooks/usePropertyDetail";
import { propertyApi } from "../../services/api/property/propertyApi";
import type { Property } from "../../types";
import { formatArea, formatMoney, formatPlace } from "../../utils/format";

const QUESTIONS = ["Tin này còn thiếu thông tin gì?", "Pháp lý ghi thế nào?", "Tôi nên hỏi người đăng điều gì?"];
const MISSING = <span className="is-missing">Người đăng chưa ghi</span>;

export function PropertyDetailPage({ owned = false }: { owned?: boolean }) {
  const { id = "" } = useParams();
  const { property, failed, missing, retry } = usePropertyDetail(id, owned);
  const backTo = owned ? "/seller/properties" : "/properties";
  const viewed = !owned && !failed ? property?.id : undefined;
  useEffect(() => { if (viewed) recentStore.add(viewed); }, [viewed]);

  if (!property) {
    return (
      <div className={owned ? "detail-page" : "page-shell detail-page"}>
        <div className="container">
          {failed ? missing ? (
            <State icon={<Building2 />} title="Tin này không còn hiển thị" text="Người đăng có thể đã gỡ hoặc đang sửa tin."
              action={<Link className="button button-primary" to={backTo}>{owned ? "Về danh sách tin" : "Xem tin khác"}</Link>} />
          ) : (
            <State tone="error" icon={<CircleAlert />} title="Chưa mở được tin" text="Kiểm tra kết nối mạng rồi thử lại."
              action={<button type="button" className="button button-secondary" onClick={retry}>Thử lại</button>} />
          ) : (
            <><SkeletonBlock className="is-gallery" /><SkeletonBlock /></>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={owned ? "detail-page" : "page-shell detail-page"}>
      <title>{`${property.title} | Nhà Thật`}</title>
      <div className="container">
        <BackLink to={backTo} label={owned ? "Tin đăng của tôi" : "Xem tất cả tin"} />
        <PropertyGallery key={property.id} property={property} />
        <div className="detail-layout">
          <article>
            <Summary property={property} owned={owned} />
            {owned ? (
              <Facts property={property} owned />
            ) : (
              <BuyerSections property={property} />
            )}
          </article>
          {owned ? <ListingReviewCard property={property} /> : <Contact property={property} />}
        </div>
        {!owned && <Nearby property={property} />}
      </div>
    </div>
  );
}

/** Quay lại đúng trang vừa xem khi có thể, để giữ bộ lọc và vị trí cuộn. */
function BackLink({ to, label }: { to: string; label: string }) {
  const internal = window.history.state?.idx > 0;
  return internal
    ? <button type="button" className="back-link" onClick={() => window.history.back()}><ChevronLeft aria-hidden="true" /> Quay lại</button>
    : <Link className="back-link" to={to}><ChevronLeft aria-hidden="true" /> {label}</Link>;
}

function Summary({ property, owned }: { property: Property; owned: boolean }) {
  const type = property.typeId === 2 ? "Cho thuê" : "Mua bán";
  const area = formatArea(property.area);
  const unitPrice = property.typeId !== 2 && property.price && property.area ? property.price / property.area : undefined;

  async function share() {
    const url = `${window.location.origin}/properties/${property.id}`;
    try {
      if (navigator.share) await navigator.share({ title: property.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Đã chép đường dẫn của tin.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) toast("Chưa chia sẻ được. Hãy chép đường dẫn trên trình duyệt.");
    }
  }

  return (
    <header className="detail-summary">
      <h1>{property.title}</h1>
      <p className="detail-location">{formatPlace(property) || property.city || "Địa chỉ đang cập nhật"}</p>
      <p className="detail-price"><strong><Price property={property} /></strong>{area && <span>{area}</span>}</p>
      {unitPrice && <p className="detail-unit">Khoảng {formatMoney(Math.round(unitPrice))} mỗi m², lấy giá chia cho diện tích trên tin.</p>}
      <div className="detail-actions">
        <span className="chip is-static">{owned ? property.typeName || type : type}</span>
        <span className="detail-code">Mã tin {property.id}</span>
        {!owned && <>
          <SaveButton propertyId={property.id} labelled />
          <button type="button" className="button button-secondary button-small" onClick={share}><Share2 aria-hidden="true" /> Chia sẻ</button>
          <CompareToggle propertyId={property.id} />
        </>}
      </div>
    </header>
  );
}

function Facts({ property, owned = false }: { property: Property; owned?: boolean }) {
  const rows: [string, ReactNode][] = [
    ["Diện tích", formatArea(property.area)],
    ["Phòng ngủ", property.bedroomCount],
    ["Phòng tắm", property.bathroomCount],
    ["Số tầng", property.floorCount],
    ["Hướng", property.direction],
    ["Pháp lý", property.legal],
    ["Phân khúc", property.categoryName],
  ];
  if (owned) rows.push(["Địa chỉ đã nhập", property.address], ["Tỉnh/thành phố", property.city]);
  return (
    <>
      <section className="detail-section" aria-labelledby="detail-facts">
        <h2 id="detail-facts">Thông tin trên tin</h2>
        <dl className="detail-facts">
          {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || MISSING}</dd></div>)}
        </dl>
      </section>
      <section className="detail-section" aria-labelledby="detail-description">
        <h2 id="detail-description">Mô tả</h2>
        <p className="detail-description">{property.description || "Người đăng chưa viết mô tả."}</p>
      </section>
    </>
  );
}

function BuyerSections({ property }: { property: Property }) {
  const { ask } = useAssistant();
  const { catalog } = useCatalog();
  const [question, setQuestion] = useState("");
  const about = { id: property.id, title: property.title };
  const send = (text: string) => ask({ property: about, question: text, send: true });
  return (
    <>
      <NeedMatch property={property} catalog={catalog} onAsk={send} />
      <Facts property={property} />
      <section className="detail-section" aria-labelledby="detail-ask">
        <h2 id="detail-ask">Hỏi trợ lý AI về tin này</h2>
        <form className="ask-listing" onSubmit={(event) => {
          event.preventDefault();
          if (!question.trim()) return;
          send(question.trim());
          setQuestion("");
        }}>
          <label className="sr-only" htmlFor="ask-listing">Câu hỏi về tin này</label>
          <input id="ask-listing" value={question} maxLength={1000} placeholder="Ví dụ: có chỗ để ô tô không?" autoComplete="off" onChange={(event) => setQuestion(event.target.value)} />
          <button type="submit" className="button button-primary" disabled={!question.trim()}>Hỏi <ArrowUp aria-hidden="true" /></button>
        </form>
        <ul className="ask-suggestions">
          {QUESTIONS.map((item) => <li key={item}><button type="button" className="chip" onClick={() => send(item)}>{item}</button></li>)}
        </ul>
        <p className="detail-note">AI chỉ biết những gì ghi trên tin và có thể trả lời sai.</p>
      </section>
      {property.typeId !== 2 ? <LoanEstimate /> : property.price ? <MoveInEstimate rent={property.price} /> : null}
    </>
  );
}

function Contact({ property }: { property: Property }) {
  const chat = useChat();
  const own = property.userId !== undefined && property.userId === chat.profile?.id;
  const card = useRef<HTMLElement>(null);
  const [cardVisible, setCardVisible] = useState(false);

  useEffect(() => {
    if (!card.current) return;
    const observer = new IntersectionObserver(([entry]) => setCardVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, []);

  const openChat = () => {
    const button = card.current?.querySelector<HTMLButtonElement>("[aria-haspopup='dialog']");
    if (button && !button.disabled) button.click();
    else card.current?.scrollIntoView({ block: "center" });
  };

  return (
    <>
      <aside className="contact-card" ref={card} aria-labelledby="contact-title">
        <div className="contact-person">
          {!own && <Avatar src={property.userAvatar} name={property.userFullname} size={48} />}
          <div>
            <h2 id="contact-title">{own ? "Đây là tin của bạn" : property.userFullname || "Người đăng tin"}</h2>
            {!own && <p>Người đăng tin này</p>}
          </div>
        </div>
        {own ? (
          <><p>Xem ai đang quan tâm và trả lời họ.</p><Link className="button button-primary full" to="/seller/customers">Xem khách quan tâm</Link></>
        ) : (
          <>
            {property.userId ? (
              <PropertyChat key={`${property.id}:${property.userId}`} propertyId={property.id} partnerId={property.userId}
                partnerName={property.userFullname} partnerAvatar={property.userAvatar} propertyTitle={property.title} disabled={!chat.profile} />
            ) : <p>Chưa mở được tin nhắn với người đăng này.</p>}
            {property.userPhone && <a className="button button-secondary full" href={`tel:${property.userPhone}`}><Phone aria-hidden="true" /> Gọi {property.userPhone}</a>}
            {property.userId && chat.profile && (
              <AppointmentForm key={`appointment:${property.id}:${chat.profile.id}`} propertyId={property.id} onBooked={() => chat.refresh()} />
            )}
            <small>Xác minh giấy tờ và người bán trước khi đặt cọc.</small>
          </>
        )}
      </aside>
      {!own && (
        <div className="detail-bar" hidden={cardVisible}>
          <strong><Price property={property} /></strong>
          {property.userPhone && <a className="button button-secondary" href={`tel:${property.userPhone}`} aria-label={`Gọi ${property.userPhone}`}><Phone aria-hidden="true" /> Gọi</a>}
          {property.userId && <button type="button" className="button button-primary" onClick={openChat}>Nhắn tin</button>}
        </div>
      )}
    </>
  );
}

function Nearby({ property }: { property: Property }) {
  const [items, setItems] = useState<Property[]>([]);
  const { id, districtId, typeId } = property;
  useEffect(() => {
    if (!districtId) return;
    let active = true;
    const params = new URLSearchParams({ page: "1", limit: "5", districtId: String(districtId) });
    if (typeId) params.set("typeId", String(typeId));
    propertyApi.list(params)
      .then((page) => { if (active) setItems(page.content.filter((item) => item.id !== id).slice(0, 4)); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [id, districtId, typeId]);
  if (!items.length) return null;
  return (
    <section className="detail-nearby" aria-labelledby="detail-nearby">
      <h2 id="detail-nearby">Tin cùng khu vực</h2>
      <div>{items.map((item) => <PropertyRow key={item.id} property={item} />)}</div>
    </section>
  );
}
