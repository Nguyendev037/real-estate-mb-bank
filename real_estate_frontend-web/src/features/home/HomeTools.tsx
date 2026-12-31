import { useState } from "react";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { PropertyImage } from "../../components/property/PropertyImage";
import { Link } from "../../components/ui/Navigation";
import { closePair } from "../../entities/property/closePair";
import { getPropertyImages } from "../../services/images/propertyImages";
import type { Property } from "../../types";
import { formatArea, formatMoney, formatPrice } from "../../utils/format";

const TY = 1_000_000_000;

function Slider({ label, value, text, min, max, step, onChange }: {
  label: string; value: number; text: string; min: number; max: number; step: number; onChange: (value: number) => void;
}) {
  return (
    <label className="slider">
      <span>{label}</span><output>{text}</output>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} style={{ "--at": (value - min) / (max - min) } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function LoanTool({ start }: { start: number }) {
  const [price, setPrice] = useState(start);
  const [down, setDown] = useState(30);
  const [rate, setRate] = useState(9);
  const [years, setYears] = useState(20);
  const loan = price * TY * (1 - down / 100);
  const monthly = rate / 1200;
  const months = years * 12;
  const payment = (loan * monthly) / (1 - (1 + monthly) ** -months);
  const interest = payment * months - loan;
  return (
    <article className="tool-loan" aria-labelledby="tool-loan">
      <h3 id="tool-loan">Mỗi tháng trả bao nhiêu?</h3>
      <p className="tool-result" role="status"><strong>{formatMoney(Math.round(payment / 100_000) * 100_000)}</strong> mỗi tháng</p>
      <div className="loan-split" style={{ "--loan": loan / (loan + interest) } as CSSProperties} aria-hidden="true"><span /><span /></div>
      <p className="loan-legend"><span>Tiền vay {formatMoney(loan)}</span><span>Tổng lãi {formatMoney(interest)}</span></p>
      <div className="tool-sliders">
        <Slider label="Giá nhà" value={price} text={`${price.toLocaleString("vi-VN")} tỷ`} min={1} max={30} step={0.5} onChange={setPrice} />
        <Slider label="Trả trước" value={down} text={`${down}%`} min={10} max={80} step={5} onChange={setDown} />
        <Slider label="Lãi suất mỗi năm" value={rate} text={`${rate.toLocaleString("vi-VN")}%`} min={4} max={16} step={0.5} onChange={setRate} />
        <Slider label="Thời gian vay" value={years} text={`${years} năm`} min={5} max={35} step={1} onChange={setYears} />
      </div>
      <small>Lãi suất là số để thử, giữ nguyên suốt kỳ vay. Hãy thay bằng mức ngân hàng báo cho bạn.</small>
    </article>
  );
}

const ROWS: [string, (property: Property) => string | undefined][] = [
  ["Giá", formatPrice],
  ["Diện tích", (property) => formatArea(property.area)],
  ["Mỗi m²", (property) => (property.price && property.area ? formatMoney(Math.round(property.price / property.area)) : undefined)],
  ["Phòng ngủ", (property) => property.bedroomCount?.toString()],
  ["Pháp lý", (property) => property.legal],
];

function CompareTool({ pair }: { pair: Property[] }) {
  return (
    <article className="tool-compare" aria-labelledby="tool-compare">
      <h3 id="tool-compare">Phân vân giữa hai căn?</h3>
      <p>Đặt cạnh nhau, chỗ khác nhau in đậm. So được tối đa 3 tin.</p>
      <table>
        <thead>
          <tr><td />{pair.map((property) => (
            <th scope="col" key={property.id}>
              <span className="tool-photo"><PropertyImage src={getPropertyImages(property)[0]} art={property} alt="" loading="lazy" /></span>
              <Link to={`/properties/${property.id}`}>{property.title}</Link>
            </th>
          ))}</tr>
        </thead>
        <tbody>
          {ROWS.map(([label, read]) => {
            const values = pair.map(read);
            return <tr key={label} className={values[0] !== values[1] ? "is-different" : undefined}><th scope="row">{label}</th>{values.map((value, index) => <td key={pair[index].id}>{value || "Chưa ghi"}</td>)}</tr>;
          })}
        </tbody>
      </table>
      <Link className="text-link" to={`/compare?ids=${pair.map((property) => property.id).join(",")}`}>Mở bảng so sánh đầy đủ <ArrowRight aria-hidden="true" /></Link>
    </article>
  );
}

export function HomeTools({ properties }: { properties: Property[] }) {
  const prices = properties.filter((property) => property.typeId === 1 && property.price).map((property) => property.price!).sort((a, b) => a - b);
  const pair = closePair(properties);
  if (!prices.length) return null;
  const start = Math.min(30, Math.max(1, Math.round((prices[Math.floor(prices.length / 2)] / TY) * 2) / 2));
  return (
    <section className="home-section container" aria-labelledby="home-tools">
      <h2 id="home-tools">Tính trước khi đi xem</h2>
      <div className="tools">
        <LoanTool start={start} />
        {pair && <CompareTool pair={pair} />}
      </div>
    </section>
  );
}
