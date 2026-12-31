import { useState } from "react";
import { HouseArt } from "../../components/house/HouseArt";
import { searchPath } from "../../entities/need/needParams";
import { useCatalog } from "../../entities/need/useCatalog";
import { useAssistant } from "../../features/assistant/context";
import { BuildHouse } from "../../features/landing/BuildHouse";
import { JobList } from "../../features/landing/JobList";
import { NightStreet } from "../../features/landing/NightStreet";
import { ReadingDesk } from "../../features/landing/ReadingDesk";
import { NeedBox } from "../../features/search/NeedBox";
import { useNavigate } from "../../hooks/useNavigate";
import { getPropertyImages } from "../../services/images/propertyImages";
import "../../styles/landing.css";

const MORNING = ["Nhà riêng", "Căn hộ", "Biệt thự", "Nhà riêng", "Văn phòng", "Nhà riêng", "Căn hộ", "Nhà riêng", "Biệt thự", "Nhà riêng", "Căn hộ", "Nhà riêng"]
  .map((categoryName, index) => ({ id: index * 5 + 2, categoryName, floorCount: 2 + (index * 3) % 4 }));

export function LandingPage() {
  const navigate = useNavigate();
  const { ask } = useAssistant();
  const { catalog, properties } = useCatalog();
  const [sentence, setSentence] = useState("");
  const read = properties.find((property) => property.typeId === 1 && property.price && property.area && property.legal && property.description && getPropertyImages(property).length);
  return (
    <div className="landing">
      <title>Giới thiệu | Nhà Thật</title>
      <NightStreet properties={properties} catalog={catalog} />
      {read && <ReadingDesk property={read} />}
      <JobList properties={properties} />
      <BuildHouse />
      <section className="morning" aria-labelledby="morning-title">
        <div className="container">
          <h2 id="morning-title">Giờ tới câu của bạn</h2>
          <NeedBox size="hero" text={sentence} onText={setSentence} catalog={catalog}
            onSearch={(parsed, text) => navigate(searchPath(parsed, text))}
            onAsk={(question) => ask(question ? { question, send: true } : undefined)} />
        </div>
        <div className="morning-street" aria-hidden="true">{MORNING.map((shape) => <HouseArt key={shape.id} shape={shape} />)}</div>
      </section>
    </div>
  );
}
