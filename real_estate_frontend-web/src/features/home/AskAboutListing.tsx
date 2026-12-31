import { ArrowUpRight } from "lucide-react";
import { PropertyFacts } from "../../components/property/PropertyFacts";
import { PropertyImage } from "../../components/property/PropertyImage";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatPlace, formatPrice } from "../../utils/format";
import { useAssistant } from "../assistant/context";

const QUESTIONS = {
  buy: ["Pháp lý ghi trên tin là gì?", "Hẻm trước nhà ô tô vào được không?", "Tính giúp giá mỗi m² của căn này", "Có tin nào tương tự mà rẻ hơn?"],
  rent: ["Tin có ghi tiền cọc mấy tháng không?", "Nội thất có sẵn những gì?", "Có được nuôi thú cưng không?", "Có tin nào tương tự mà rẻ hơn?"],
};

/** Câu hỏi gửi kèm đúng tin này, trợ lý trả lời dựa trên nội dung tin. */
export function AskAboutListing({ property }: { property: Property }) {
  const { ask } = useAssistant();
  const about = { id: property.id, title: property.title };
  return (
    <section className="home-ask" aria-labelledby="home-ask">
      <div className="container">
        <div className="ask-copy">
          <h2 id="home-ask">Đang xem căn nào, hỏi luôn căn đó.</h2>
          <p>Trợ lý AI đọc nội dung tin rồi trả lời bằng tiếng Việt. Tin không ghi thì nó nói là không ghi, để bạn hỏi thẳng người đăng.</p>
          <button type="button" className="button button-inverse" onClick={() => ask()}>Mở trợ lý AI</button>
        </div>
        <div className="ask-stage">
          <article>
            <div className="ask-photo"><PropertyImage src={getPropertyImages(property)[0]} art={property} alt="" loading="lazy" /></div>
            <div>
              <strong>{formatPrice(property)}</strong>
              <h3>{property.title}</h3>
              <p>{formatPlace(property)}</p>
              <PropertyFacts property={property} />
            </div>
          </article>
          <ul>
            {QUESTIONS[property.typeId === 2 ? "rent" : "buy"].map((question) => (
              <li key={question}>
                <button type="button" onClick={() => ask({ property: about, question, send: true })}>{question}<ArrowUpRight aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
