import { useMemo } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { PropertyImage } from "../../components/property/PropertyImage";
import { fold } from "../../entities/need/parseNeed";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatArea, formatMoney, formatPlace, formatPrice } from "../../utils/format";
import { useAssistant } from "../assistant/context";
import { usePinned } from "./scroll";

type Line = "price" | "area" | "legal" | "description";
interface Scene { question: string; look: Line[]; steps: string[]; answer: string }

/** Câu hỏi mà tin này chắc chắn không trả lời, để cho thấy trợ lý không đoán bừa. */
const SILENT: [RegExp, string][] = [
  [/thu cung|cho meo/, "Có được nuôi chó mèo không?"],
  [/ngap/, "Mùa mưa đường có ngập không?"],
  [/hang xom/, "Hàng xóm có ồn không?"],
];

function scenes(property: Property): Scene[] {
  const text = fold(property.description || "");
  const silent = SILENT.find(([pattern]) => !pattern.test(text))?.[1];
  return [
    { question: "Tính ra mỗi m² bao nhiêu?", look: ["price", "area"], steps: ["Đọc giá và diện tích", "Chia giá cho diện tích"],
      answer: `${formatPrice(property)} cho ${formatArea(property.area)}, tức khoảng ${formatMoney(Math.round(property.price! / property.area! / 1000) * 1000)} mỗi m².` },
    { question: "Giấy tờ nhà này thế nào?", look: ["legal"], steps: ["Tìm mục pháp lý"],
      answer: property.legal ? `Tin ghi “${property.legal}”. Bạn nên xem bản gốc trước khi đặt cọc.` : "Tin chưa ghi pháp lý. Bạn hỏi người đăng trước khi hẹn xem nhé." },
    ...(silent ? [{ question: silent, look: ["description" as const], steps: ["Đọc hết phần mô tả", "Không thấy chỗ nào nhắc tới"],
      answer: "Tin không ghi điều này nên tôi không đoán. Bạn nhắn thẳng người đăng để hỏi." }] : []),
  ];
}

export function ReadingDesk({ property }: { property: Property }) {
  const { ask } = useAssistant();
  const plan = useMemo(() => scenes(property), [property]);
  const { scene, step } = usePinned(plan.length * 10);
  const at = Math.min(plan.length - 1, Math.floor(step / 10));
  const { question, look, steps, answer } = plan[at];
  const about = { id: property.id, title: property.title };
  const line = (name: Line) => ({ "data-look": look.includes(name) || undefined });
  return (
    <section className="desk" ref={scene} aria-labelledby="desk-title">
      <div className="desk-stage">
        <div className="container">
          <header>
            <h2 id="desk-title">Trợ lý đọc tin trước, trả lời sau</h2>
            <p>Mỗi câu trả lời chỉ ra chỗ nó lấy thông tin. Tin không ghi thì nó nói là không ghi.</p>
          </header>
          <article className="desk-listing" key={at}>
            <div className="desk-photo"><PropertyImage src={getPropertyImages(property)[0]} art={property} alt="" loading="lazy" /></div>
            <div>
              <h3>{property.title}</h3>
              <p>{formatPlace(property)}</p>
              <dl>
                <div {...line("price")}><dt>Giá</dt><dd>{formatPrice(property)}</dd></div>
                <div {...line("area")}><dt>Diện tích</dt><dd>{formatArea(property.area)}</dd></div>
                <div {...line("legal")}><dt>Pháp lý</dt><dd>{property.legal || "Chưa ghi"}</dd></div>
              </dl>
              <p className="desk-text" {...line("description")}>{property.description}</p>
            </div>
          </article>
          <div className="desk-talk">
            <ol>
              {plan.map((item, index) => (
                <li key={item.question} aria-current={index === at ? "step" : undefined}>
                  <button type="button" onClick={() => ask({ property: about, question: item.question, send: true })}>{item.question}<ArrowUpRight aria-hidden="true" /></button>
                </li>
              ))}
            </ol>
            <div className="desk-answer" key={question}>
              <ul>{steps.map((label) => <li key={label}><Check aria-hidden="true" />{label}</li>)}</ul>
              <p>{answer}</p>
            </div>
            <small>Câu trả lời mẫu dựng từ chính tin này. Bấm vào câu hỏi để hỏi trợ lý thật.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
