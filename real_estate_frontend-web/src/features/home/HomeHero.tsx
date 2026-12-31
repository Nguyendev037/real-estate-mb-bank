import { useEffect, useMemo, useRef, useState } from "react";
import { searchPath } from "../../entities/need/needParams";
import { matchNeed } from "../../entities/need/matchNeed";
import { parseNeed } from "../../entities/need/parseNeed";
import { useCatalog } from "../../entities/need/useCatalog";
import { useNavigate } from "../../hooks/useNavigate";
import { useAssistant } from "../assistant/context";
import { NeedBox } from "../search/NeedBox";
import { demoSentences } from "./demoSentences";
import { Street } from "./Street";
import { useTypedDemo } from "./useTypedDemo";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function HomeHero() {
  const navigate = useNavigate();
  const { ask, isOpen } = useAssistant();
  const { catalog, properties } = useCatalog();
  const [sentence, setSentence] = useState("");
  const [paused, setPaused] = useState(still);
  const [visible, setVisible] = useState(true);
  const [busy, setBusy] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  const samples = useMemo(() => demoSentences(properties), [properties]);
  const demo = useTypedDemo(samples, !sentence && !paused && visible && !busy && !isOpen);
  const spoken = sentence || demo;
  const matches = useMemo(() => {
    const { need } = parseNeed(spoken, catalog);
    if (!Object.keys(need).length) return undefined;
    return new Set(properties.filter((property) => matchNeed(property, need, catalog).every((match) => match.result === "yes")).map((property) => property.id));
  }, [spoken, catalog, properties]);

  return (
    <section className="hero" ref={section}>
      <div className="container hero-copy">
        <h1>Nói một câu, thấy nhà <span className="mark-inverse">thật</span>.</h1>
        <p>Mỗi ngôi nhà trên phố này là một tin đang hiển thị. Gõ điều bạn cần, nhà hợp ý sẽ sáng đèn.</p>
        <div onFocus={() => setBusy(true)} onBlur={() => setBusy(false)}>
          <NeedBox size="hero" text={sentence} ghost={demo} onText={setSentence} catalog={catalog}
            onSearch={(parsed, text) => navigate(searchPath(parsed, text))}
            onAsk={(question) => ask(question ? { question, send: true } : undefined)} />
        </div>
        {samples.length > 0 && (
          <p className="hero-samples">
            <span>Thử:</span>
            {samples.slice(0, 3).map((sample) => (
              <button type="button" key={sample} onClick={() => setSentence(sample)}>{sample.split(",")[0].replace(/ \d+ phòng ngủ/, "")}</button>
            ))}
          </p>
        )}
      </div>
      {properties.length > 0
        ? <Street properties={properties} matches={matches} playing={!paused} onTogglePlay={sentence ? undefined : () => setPaused((value) => !value)} />
        : <div className="street is-empty" />}
    </section>
  );
}
