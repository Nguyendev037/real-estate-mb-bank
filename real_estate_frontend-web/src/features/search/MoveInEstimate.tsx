import { useState } from "react";
import { formatMoney } from "../../utils/format";

function Months({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="segmented" role="group" aria-label={label}>
        {[1, 2, 3].map((months) => <button type="button" key={months} aria-pressed={value === months} onClick={() => onChange(months)}>{months} tháng</button>)}
      </div>
    </div>
  );
}

/** Số tiền phải có sẵn trước khi dọn vào. Số tháng do người thuê chọn theo lời chủ nhà. */
export function MoveInEstimate({ rent }: { rent: number }) {
  const [deposit, setDeposit] = useState(1);
  const [advance, setAdvance] = useState(1);
  return (
    <section className="detail-section" aria-labelledby="move-in">
      <h2 id="move-in">Dọn vào cần sẵn bao nhiêu?</h2>
      <div className="move-in">
        <Months label="Tiền cọc" value={deposit} onChange={setDeposit} />
        <Months label="Trả trước tiền thuê" value={advance} onChange={setAdvance} />
        <p className="loan-result" role="status">
          <strong>{formatMoney(rent * (deposit + advance))}</strong>
          <span>gồm {formatMoney(rent * deposit)} tiền cọc và {formatMoney(rent * advance)} tiền thuê</span>
        </p>
      </div>
      <p className="detail-note">Hỏi người đăng số tháng cọc, phí quản lý, điện nước. Xem nhà và ký hợp đồng rồi mới chuyển tiền.</p>
    </section>
  );
}
