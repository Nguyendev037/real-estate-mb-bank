import { useEffect, useState } from "react";
import { ArrowRight, CircleAlert, House } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { PropertyCard, PropertyRow } from "../../components/property/PropertyCard";
import { PropertyImage } from "../../components/property/PropertyImage";
import { SkeletonBlock, SkeletonRows } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { searchPath } from "../../entities/need/needParams";
import { useCatalog } from "../../entities/need/useCatalog";
import type { ParsedNeed } from "../../entities/need/parseNeed";
import { useAssistant } from "../../features/assistant/context";
import { NeedBox } from "../../features/search/NeedBox";
import { useNavigate } from "../../hooks/useNavigate";
import { propertyApi } from "../../services/api/property/propertyApi";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatArea, formatMoney } from "../../utils/format";

export function HomePage() {
  const navigate = useNavigate();
  const { ask } = useAssistant();
  const { catalog } = useCatalog();
  const [sentence, setSentence] = useState("");
  const [latest, setLatest] = useState<Property[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    propertyApi.list(new URLSearchParams({ page: "1", limit: "6" }))
      .then((page) => { if (active) { setLatest(page.content); setFailed(false); } })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  const search = (parsed: ParsedNeed, text: string) => navigate(searchPath(parsed, text));

  // Tin mới nhất có ảnh lên trước; không tin nào có ảnh thì giữ thứ tự mới nhất.
  const lead = latest?.find((property) => getPropertyImages(property).length) ?? latest?.[0];
  const [featured, large, ...rows] = lead ? [lead, ...latest!.filter((property) => property !== lead)] : [];
  const topDistricts = catalog.districts.slice(0, 2).map((district) => district.name);
  const samples = topDistricts.map((name, index) => (index ? `Thuê ở ${name}` : `Mua nhà ở ${name}`));
  const questions = [
    "Căn 2 phòng ngủ nào dưới 3 tỷ?",
    `Tin nào ở ${topDistricts[0] || "Quận 7"} có sổ hồng?`,
    "Thuê dưới 15 triệu thì có căn nào?",
  ];

  return (
    <>
      <title>Nhà Thật | Nói một câu, thấy nhà thật</title>
      <section className="hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <h1>Nói một câu, thấy nhà <span className="mark-inverse">thật</span>.</h1>
            <p>Mô tả nơi bạn cần như đang nhắn cho người quen. Mọi tin ở đây đã qua người duyệt.</p>
            <NeedBox size="hero" text={sentence} onText={setSentence} catalog={catalog} onSearch={search}
              onAsk={(question) => ask(question ? { question, send: true } : undefined)} />
            {samples.length > 0 && (
              <p className="hero-samples">
                Thử với:{" "}
                {samples.map((sample) => (
                  <button type="button" key={sample} onClick={() => setSentence(sample)}>{sample}</button>
                ))}
              </p>
            )}
          </div>
          {featured ? (
            <Link className="hero-listing" to={`/properties/${featured.id}`}>
              <PropertyImage src={getPropertyImages(featured)[0]} alt="" loading="eager" fetchPriority="high" />
              <span className="hero-caption">
                <small>{featured === latest?.[0] ? "Tin mới nhất" : "Tin mới"}</small>
                <strong>{featured.title}</strong>
                <span>{[formatMoney(featured.price), formatArea(featured.area)].filter(Boolean).join(" · ")}</span>
              </span>
            </Link>
          ) : !failed && !latest && <div className="hero-listing is-loading" aria-hidden="true" />}
        </div>
      </section>

      <section className="home-section container" aria-labelledby="home-latest">
        <div className="section-heading">
          <h2 id="home-latest">Tin vừa được duyệt</h2>
          <Link className="text-link" to="/properties">Xem tất cả tin <ArrowRight aria-hidden="true" /></Link>
        </div>
        {failed ? (
          <State tone="error" icon={<CircleAlert />} title="Chưa tải được tin mới"
            text="Kiểm tra kết nối mạng rồi thử lại. Bạn vẫn có thể gõ nhu cầu ở trên."
            action={<button type="button" className="button button-secondary" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>Thử lại</button>} />
        ) : !latest ? (
          <div className="latest-layout"><SkeletonBlock className="is-photo" /><SkeletonRows /></div>
        ) : !featured ? (
          <State icon={<House />} title="Chưa có tin nào đang hiển thị" text="Tin mới sẽ xuất hiện ở đây sau khi được duyệt."
            action={<Link className="button button-primary" to="/seller/post">Đăng tin</Link>} />
        ) : (
          <div className="latest-layout">
            <PropertyCard property={large || featured} priority />
            {rows.length > 0 && <div className="latest-rows">{rows.map((property) => <PropertyRow key={property.id} property={property} />)}</div>}
          </div>
        )}
      </section>

      {catalog.districts.length > 0 && (
        <section className="home-districts" aria-labelledby="home-districts">
          <div className="container">
            <h2 id="home-districts">Đang có nhà ở đâu</h2>
            <ul>
              {catalog.districts.map((district) => (
                <li key={district.id}>
                  <Link to={`/properties?districtId=${district.id}`}><strong>{district.name}</strong> <span>{district.count} tin</span></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="home-section container home-assistant" aria-labelledby="home-assistant">
        <div>
          <h2 id="home-assistant">Chưa rõ mình cần gì? Hỏi trước đã.</h2>
          <p>Trợ lý AI đọc các tin đang hiển thị, trả lời bằng tiếng Việt và dẫn lại tin gốc để bạn kiểm tra.</p>
        </div>
        <ul>
          {questions.map((question) => (
            <li key={question}>
              <button type="button" onClick={() => ask({ question, send: true })}>{question}<ArrowRight aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-seller" aria-labelledby="home-seller">
        <div className="container">
          <div>
            <h2 id="home-seller">Có nhà cần bán hoặc cho thuê?</h2>
            <p>Nhập thông tin, thêm tối đa 5 ảnh, rồi nhân viên duyệt trước khi tin hiển thị.</p>
          </div>
          <Link className="button button-primary" to="/seller/post">Đăng tin</Link>
        </div>
      </section>
    </>
  );
}
