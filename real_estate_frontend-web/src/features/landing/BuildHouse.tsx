import { Link } from "../../components/ui/Navigation";
import { useCentered } from "./scroll";

const STAGES = [
  ["Người bán kể về căn nhà", "Điền form hoặc nói vài câu cho trợ lý soạn giúp, thêm tối đa 5 ảnh."],
  ["Trợ lý soát chỗ lệch", "Giá hay diện tích trong mô tả khác với ô đã nhập, tiêu đề trùng tin khác, giá lệch xa các tin cùng loại: đều được đánh dấu."],
  ["Nhân viên đọc rồi duyệt", "Người duyệt là nhân viên trong ca trực. Tin chưa ổn được trả lại kèm lý do để bạn sửa."],
  ["Đèn sáng, khách nhắn tới", "Tin hiện trên phố. Khách nhắn tin và đặt lịch xem thẳng với người đăng."],
];

const windows = [[62, 62], [132, 62], [62, 140], [132, 140]];

/** Căn nhà xây dần theo bốn bước: bản vẽ, tường mái, cửa, đèn. */
function House() {
  return (
    <svg viewBox="0 0 260 330" aria-hidden="true">
      <g className="is-plan"><path d="M40 320V44L130 10l90 34v276zM40 118h180M40 196h180M130 10v310" /><path d="M24 320h212M40 330v-6M220 330v-6" /></g>
      <g className="is-walls">
        <rect className="ha-wall" x="40" y="44" width="180" height="276" /><rect className="ha-shade" x="198" y="44" width="22" height="276" />
        <path className="ha-roof" d="M28 48L130 8l102 40v8H28z" />
        <rect className="ha-roof" x="32" y="112" width="196" height="8" /><rect className="ha-roof" x="32" y="192" width="196" height="8" />
      </g>
      <g className="is-doors">
        {windows.map(([x, y]) => <g key={`${x}-${y}`}><rect className="ha-win" x={x} y={y} width="46" height="42" /><path className="ha-stroke" d={`M${x + 23} ${y}v42M${x} ${y + 20}h46`} /></g>)}
        <path className="ha-stroke is-rail" d="M48 178h142M48 178v14M190 178v14M66 178v14M84 178v14M102 178v14M120 178v14M138 178v14M156 178v14M174 178v14" />
        <rect className="ha-door" x="58" y="238" width="78" height="82" /><path className="ha-stroke is-soft" d="M58 254h78M58 270h78M58 286h78M58 302h78" />
        <rect className="ha-win" x="150" y="238" width="36" height="82" />
        <path className="ha-wall" d="M48 214h148l8 22H40z" /><path className="ha-roof" d="M48 214h18l-4 22H40zM85 214h18l-1 22H81zM122 214h18l3 22h-20zM159 214h18l7 22h-21z" />
      </g>
      <g className="is-guest"><path className="ha-leaf" d="M206 320q4-26 14-14q10-22 20 0q12-8 14 14z" /></g>
    </svg>
  );
}

export function BuildHouse() {
  const { list, active } = useCentered();
  return (
    <section className="build" aria-labelledby="build-title">
      <div className="container">
        <h2 id="build-title">Một tin đi qua bốn bước rồi mới lên phố</h2>
        <div className="build-house" data-stage={active + 1}>
          <House />
          <p key={active}>{["Đang soạn", "Đang soát", "Đang duyệt", "Đang hiển thị"][active]}</p>
        </div>
        <ol ref={list}>
          {STAGES.map(([title, text], index) => <li key={title} data-active={index === active || undefined}><h3>{title}</h3><p>{text}</p>{index === STAGES.length - 1 && <Link className="button button-primary" to="/seller/post">Đăng tin</Link>}</li>)}
        </ol>
      </div>
    </section>
  );
}
