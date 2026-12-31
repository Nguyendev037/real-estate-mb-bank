import type { ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { closePair } from "../../entities/property/closePair";
import type { Property } from "../../types";
import { formatArea, formatMoney, formatPrice } from "../../utils/format";
import { useAssistant } from "../assistant/context";
import { useCentered } from "./scroll";

const RATE = 9, YEARS = 20, SHARE = 0.7;
const monthly = (price: number) => { const rate = RATE / 1200; return (price * SHARE * rate) / (1 - (1 + rate) ** -(YEARS * 12)); };
const round = (value: number) => Math.round(value / 100_000) * 100_000;

interface Job { say: string; note: string; result: ReactNode }

function jobs([first, second]: Property[]): Job[] {
  const rows: [string, (property: Property) => string | undefined][] = [
    ["Giá", formatPrice], ["Diện tích", (property) => formatArea(property.area)],
    ["Mỗi m²", (property) => formatMoney(Math.round(property.price! / property.area!))], ["Phòng ngủ", (property) => property.bedroomCount?.toString()],
  ];
  return [
    { say: "So sánh hai căn này giúp mình", note: "Đặt cạnh nhau từng dòng, tối đa ba tin.", result: (
      <table>
        <thead><tr><td />{[first, second].map((property) => <th key={property.id} scope="col">{property.title}</th>)}</tr></thead>
        <tbody>{rows.map(([label, read]) => <tr key={label}><th scope="row">{label}</th><td>{read(first)}</td><td>{read(second)}</td></tr>)}</tbody>
      </table>
    ) },
    { say: `Mua căn ${formatPrice(first)}, vay 70% thì mỗi tháng trả bao nhiêu?`, note: "Tính ra số trả mỗi tháng, bạn đổi lãi suất và thời hạn được.", result: (
      <div className="job-sum"><strong>{formatMoney(round(monthly(first.price!)))}</strong><span>mỗi tháng trong {YEARS} năm</span><p>Vay {formatMoney(first.price! * SHARE)}, lãi thử {RATE}% mỗi năm. Hãy thay bằng mức ngân hàng báo cho bạn.</p></div>
    ) },
    { say: "Đặt lịch xem căn này sáng thứ Bảy", note: "Việc gửi đi thay bạn thì trợ lý luôn hỏi lại trước.", result: (
      <div className="job-ask">
        <b>Đặt lịch xem nhà</b>
        <dl><div><dt>Tin</dt><dd>{first.title}</dd></div><div><dt>Giờ</dt><dd>9:00, thứ Bảy</dd></div></dl>
        <p><span>Để sau</span><span className="is-yes"><Check aria-hidden="true" />Đồng ý</span></p>
      </div>
    ) },
    { say: "Soạn tin bán nhà 70 m² ở Gò Vấp, 3 phòng ngủ, 6,2 tỷ", note: "Bạn kể, trợ lý điền sẵn form đăng tin. Ô nào cũng sửa được.", result: (
      <dl className="job-form">{[["Hình thức", "Bán"], ["Loại nhà", "Nhà riêng"], ["Khu vực", "Gò Vấp"], ["Diện tích", "70 m²"], ["Phòng ngủ", "3"], ["Giá", "6,2 tỷ"]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    ) },
  ];
}

export function JobList({ properties }: { properties: Property[] }) {
  const { ask } = useAssistant();
  const { list, active } = useCentered();
  const pair = closePair(properties);
  if (!pair) return null;
  return (
    <section className="jobs" aria-labelledby="jobs-title">
      <div className="container">
        <h2 id="jobs-title">Nói việc cần làm, trợ lý làm trước cho bạn xem</h2>
        <ol ref={list}>
          {jobs(pair).map(({ say, note, result }, index) => (
            <li key={say} data-active={index === active || undefined}>
              <div>
                <h3>“{say}”</h3>
                <p>{note}</p>
                <button type="button" className="button button-secondary" onClick={() => ask({ question: say })}>Thử câu này<ArrowUpRight aria-hidden="true" /></button>
              </div>
              <div className="job-result">{result}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
