import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, CircleAlert, House } from "lucide-react";
import { HouseArt } from "../../components/house/HouseArt";
import { PropertyCard, PropertyRow } from "../../components/property/PropertyCard";
import { Link } from "../../components/ui/Navigation";
import { SkeletonCards } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { faqItems } from "../../content/faq";
import { useCatalog } from "../../entities/need/useCatalog";
import { useRecentIds } from "../../entities/property/recentStore";
import { AskAboutListing } from "../../features/home/AskAboutListing";
import { BudgetExplorer } from "../../features/home/BudgetExplorer";
import { DistrictExplorer } from "../../features/home/DistrictExplorer";
import { HomeHero } from "../../features/home/HomeHero";
import { HomeTools } from "../../features/home/HomeTools";
import { propertyApi } from "../../services/api/property/propertyApi";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";

const TABS = [["", "Tất cả"], ["1", "Mua"], ["2", "Thuê"]] as const;
const SHOWN = 8;

/** Tin mới nhất, đổi Mua hay Thuê thì tải lại đúng loại đó. */
function Latest() {
  const [type, setType] = useState<(typeof TABS)[number][0]>("");
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; items?: Property[] }>();
  const key = `${type}#${attempt}`;

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: "1", limit: String(SHOWN) });
    const typeId = key.split("#")[0];
    if (typeId) params.set("typeId", typeId);
    propertyApi.list(params)
      .then((page) => { if (active) setLoaded({ key, items: page.content }); })
      .catch(() => { if (active) setLoaded({ key }); });
    return () => { active = false; };
  }, [key]);

  const loading = loaded?.key !== key;
  const items = loaded?.items;
  return (
    <section className="home-section container" aria-labelledby="home-latest">
      <div className="section-heading">
        <h2 id="home-latest">Tin vừa được duyệt</h2>
        <div className="segmented" role="group" aria-label="Loại tin">
          {TABS.map(([value, label]) => <button type="button" key={label} aria-pressed={type === value} onClick={() => setType(value)}>{label}</button>)}
        </div>
        <Link className="text-link" to={`/properties${type ? `?typeId=${type}` : ""}`}>Xem tất cả <ArrowRight aria-hidden="true" /></Link>
      </div>
      {!loading && !items ? (
        <State tone="error" icon={<CircleAlert />} title="Chưa tải được tin mới"
          text="Kiểm tra kết nối mạng rồi thử lại. Bạn vẫn có thể gõ nhu cầu ở trên."
          action={<button type="button" className="button button-secondary" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>} />
      ) : !items ? (
        <SkeletonCards count={4} />
      ) : !items.length ? (
        <State icon={<House />} title="Chưa có tin nào đang hiển thị" text="Tin mới sẽ xuất hiện ở đây sau khi được duyệt."
          action={<Link className="button button-primary" to="/seller/post">Đăng tin</Link>} />
      ) : (
        <div className="property-grid latest-grid" aria-busy={loading}>
          {items.map((property) => <PropertyCard key={property.id} property={property} />)}
        </div>
      )}
    </section>
  );
}

function Recent({ properties }: { properties: Property[] }) {
  const items = useRecentIds().flatMap((id) => properties.find((property) => property.id === id) || []).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="home-recent container" aria-labelledby="home-recent">
      <h2 id="home-recent">Bạn xem gần đây</h2>
      <div>{items.map((property) => <PropertyRow key={property.id} property={property} />)}</div>
    </section>
  );
}

const SELLER_HOUSES = [
  { id: 4, categoryName: "Nhà riêng", floorCount: 3 }, { id: 9, categoryName: "Căn hộ" }, { id: 11, categoryName: "Biệt thự" }, { id: 6, categoryName: "Nhà riêng", floorCount: 4 },
];

export function HomePage() {
  const { catalog, properties } = useCatalog();
  const asked = properties.find((property) => property.typeId === 1 && property.bedroomCount && getPropertyImages(property).length) || properties[0];
  return (
    <>
      <title>Nhà Thật | Nói một câu, thấy nhà thật</title>
      <HomeHero />
      <Recent properties={properties} />
      <Latest />
      {properties.length > 0 && (
        <>
          <BudgetExplorer properties={properties} />
          <DistrictExplorer catalog={catalog} properties={properties} />
          <AskAboutListing property={asked} />
          <HomeTools properties={properties} />
        </>
      )}

      <section className="home-section home-faq container" aria-labelledby="home-faq">
        <div>
          <h2 id="home-faq">Hay được hỏi</h2>
          <Link className="text-link" to="/faq">Xem mọi câu hỏi <ArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="faq-list">
          {[0, 3, 5, 7].map((index) => faqItems[index]).map((item) => (
            <details key={item.question} name="home-faq">
              <summary><span>{item.question}</span><ChevronDown aria-hidden="true" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="home-seller" aria-labelledby="home-seller">
        <div className="container">
          <div>
            <h2 id="home-seller">Thêm nhà của bạn vào phố</h2>
            <p>Nhập thông tin, thêm tối đa 5 ảnh. Nhân viên duyệt xong, tin hiện trên phố và khách nhắn thẳng cho bạn.</p>
            <Link className="button button-primary" to="/seller/post">Đăng tin</Link>
          </div>
          <div className="seller-street" aria-hidden="true">{SELLER_HOUSES.map((shape) => <HouseArt key={shape.id} shape={shape} />)}</div>
        </div>
      </section>
    </>
  );
}
