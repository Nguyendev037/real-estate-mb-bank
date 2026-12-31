import { useMemo } from "react";
import type { CSSProperties, ReactNode } from "react";
import { HouseArt } from "../../components/house/HouseArt";
import type { HouseShape } from "../../components/house/HouseArt";
import { Link } from "../../components/ui/Navigation";
import { matchNeed } from "../../entities/need/matchNeed";
import { parseNeed } from "../../entities/need/parseNeed";
import type { Catalog } from "../../entities/need/parseNeed";
import type { Property } from "../../types";
import { formatPrice } from "../../utils/format";
import { useAssistant } from "../assistant/context";
import { demoSentences } from "../home/demoSentences";
import { Skyline } from "../home/Skyline";
import { usePinned } from "./scroll";

const STEPS = 100;
const TYPED = [10, 42] as const;   // nấc bắt đầu và kết thúc gõ câu
const CHIPS = 50;                  // câu tách thành bộ lọc
const LIGHTS = 62;                 // căn đầu tiên sáng đèn, mỗi căn sau cách 5 nấc
const SLOTS = [4, 7, 9, 12, 2];    // chỗ của nhà khớp trên phố, căn đầu gần giữa
const FALLBACK = "Thuê căn hộ 2 phòng ngủ ở Quận 7, dưới 15 triệu";
const NAMES = ["Nhà riêng", "Căn hộ", "Nhà riêng", "Biệt thự", "Căn hộ", "Nhà riêng", "Văn phòng", "Căn hộ", "Nhà riêng", "Căn hộ", "Đất nền", "Nhà riêng", "Căn hộ", "Biệt thự", "Nhà riêng"];
const plain: HouseShape[] = NAMES.map((categoryName, index) => ({ id: index * 7 + 3, categoryName, floorCount: 2 + (index * 5) % 4, area: 80 }));

const STARS = [[6, 14], [13, 32], [19, 9], [27, 22], [34, 40], [41, 12], [48, 30], [57, 8], [63, 25], [70, 14], [77, 36], [84, 10], [91, 27], [96, 16], [9, 46], [52, 44], [88, 45]];

/** Câu mẫu, bộ lọc và các căn khớp đều lấy từ tin đang hiển thị. Chưa tải được tin thì phố vẫn sáng, chỉ không nêu số. */
function useStory(properties: Property[], catalog: Catalog) {
  return useMemo(() => {
    const sentence = demoSentences(properties)[0] ?? FALLBACK;
    const { need, marks } = parseNeed(sentence, catalog);
    const fits = properties.filter((property) => matchNeed(property, need, catalog).every((match) => match.result === "yes"));
    const others = properties.filter((property) => !fits.includes(property));
    const lit = new Map<number, Property | undefined>(SLOTS.slice(0, fits.length || 3).map((slot, index) => [slot, fits[index]]));
    const houses = plain.map((shape, index) => lit.get(index) ?? (properties.length ? others[(index * 3) % Math.max(1, others.length)] : undefined) ?? shape);
    return { sentence, marks, total: fits.length, houses, lit };
  }, [properties, catalog]);
}

function Spoken({ sentence, marks, length, split }: { sentence: string; marks: [number, number][]; length: number; split: boolean }) {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const [start, end] of marks) {
    if (end <= from) continue;
    const begin = Math.max(start, from);
    parts.push(<span key={from}>{sentence.slice(from, Math.min(begin, length))}</span>);
    if (length > begin) parts.push(<mark key={`m${begin}`}>{sentence.slice(begin, Math.min(end, length))}</mark>);
    from = end;
  }
  parts.push(<span key="rest">{sentence.slice(from, Math.max(from, length))}</span>);
  return (
    <>
      <p className="sr-only">Câu mẫu: {sentence}</p>
      <p className="night-sentence" data-split={split || undefined} aria-hidden="true">{parts}{!split && <i />}</p>
    </>
  );
}

/** Xe máy chạy theo nhịp cuộn, đèn pha soi đường. */
function Motorbike() {
  return (
    <svg className="night-bike" viewBox="0 0 220 64" width="220" height="64" aria-hidden="true">
      <path className="bike-beam" d="M72 30L220 14V62H80z" />
      <circle className="bike-wheel" cx="16" cy="52" r="9" /><circle className="bike-wheel" cx="64" cy="52" r="9" />
      <path className="bike-body" d="M8 40q2-9 14-9h14l6 9h10l4-14h7l5 20q-9-5-14 3l-1 3H28q-2-10-12-10-5 0-8 2z" />
      <path className="bike-seat" d="M12 30h24l-3 5H14z" />
      <path className="bike-rider" d="M20 30q-1-15 9-17 8 0 10 6l13 7-2 4-14-5 1 6 8 2-2 13h-5l1-9-14-1q-5-1-5-6z" />
      <circle className="bike-helmet" cx="32" cy="7" r="7" /><path className="bike-seat" d="M30 8h10v3H31z" />
      <circle className="bike-lamp" cx="66" cy="29" r="3" />
    </svg>
  );
}

export function NightStreet({ properties, catalog }: { properties: Property[]; catalog: Catalog }) {
  const { ask } = useAssistant();
  const { scene, step } = usePinned(STEPS);
  const { sentence, marks, total, houses, lit } = useStory(properties, catalog);
  const length = Math.round(sentence.length * Math.min(1, Math.max(0, (step - TYPED[0]) / (TYPED[1] - TYPED[0]))));
  const order = [...lit.keys()];
  const caption = step < CHIPS ? "Gõ như đang nhắn cho người quen."
    : step < LIGHTS ? "Phần hiểu được tách thành bộ lọc, bạn sửa từng phần được."
    : total ? `${total} tin khớp câu này đang sáng đèn.` : "Nhà khớp câu này sáng đèn.";
  return (
    <section className="night" ref={scene} aria-labelledby="night-title">
      <div className="night-stage" data-act={step < TYPED[0] ? "open" : "told"}>
        <svg className="night-stars" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
          {STARS.map(([x, y], index) => <path key={x} style={{ "--i": index } as CSSProperties} d={`M${x} ${y}h.001`} />)}
        </svg>
        <div className="container night-copy">
          <div className="night-open">
            <h1 id="night-title">Bạn nói một câu, cả phố trả lời.</h1>
            <p>Nhà Thật là trang mua, thuê và đăng nhà có trợ lý AI đọc tin cùng bạn.</p>
            <div>
              <Link className="button button-primary" to="/">Tìm nhà ngay</Link>
              <button type="button" className="button button-inverse" onClick={() => ask()}>Hỏi trợ lý AI</button>
            </div>
          </div>
          <div className="night-told">
            <Spoken sentence={sentence} marks={marks} length={length} split={step >= CHIPS} />
            <p className="night-caption" key={caption}>{caption}</p>
          </div>
        </div>
        <div className="night-street">
          <Skyline />
          <div className="night-houses">
            {houses.map((shape, index) => {
              const turn = order.indexOf(index);
              const on = turn >= 0 && step >= LIGHTS + turn * 5;
              const property = lit.get(index);
              return (
                <span key={index} className={`night-house${on ? " is-lit" : ""}`}>
                  <HouseArt shape={shape} />
                  {on && property && <Link className="street-flag" to={`/properties/${property.id}`} aria-label={`${property.title}, ${formatPrice(property)}`}>{formatPrice(property)}</Link>}
                </span>
              );
            })}
          </div>
          <Motorbike />
        </div>
        <p className="night-cue" aria-hidden="true">Cuộn xuống, xe chạy theo bạn</p>
      </div>
    </section>
  );
}
