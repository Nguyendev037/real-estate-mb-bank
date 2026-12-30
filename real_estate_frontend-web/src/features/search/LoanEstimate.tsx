import { useState } from "react";
import { readMoney } from "../../entities/need/needParams";
import { formatMoney } from "../../utils/format";

/** Trả đều hằng tháng. Cả ba con số do người dùng nhập, không có lãi suất gợi ý. */
export function LoanEstimate() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const loan = readMoney(amount);
  const monthlyRate = Number(rate.replace(",", ".")) / 1200;
  const months = Math.round(Number(years.replace(",", ".")) * 12);
  const valid = loan && rate.trim() && monthlyRate >= 0 && monthlyRate < 0.1 && months > 0 && months <= 600;
  const payment = valid
    ? monthlyRate ? (loan * monthlyRate) / (1 - (1 + monthlyRate) ** -months) : loan / months
    : undefined;
  return (
    <section className="detail-section" aria-labelledby="loan-estimate">
      <h2 id="loan-estimate">Tính khoản trả góp</h2>
      <div className="loan-fields">
        <label className="field"><span>Số tiền vay</span>
          <input value={amount} onChange={(event) => setAmount(event.target.value)} autoComplete="off" aria-describedby="loan-help" />
          <small className="field-hint" id="loan-help">{amount && !loan ? "Hãy gõ như “2 tỷ” hoặc “800 triệu”." : loan ? `= ${loan.toLocaleString("vi-VN")} đ` : "Ví dụ: 2 tỷ"}</small>
        </label>
        <label className="field"><span>Lãi suất mỗi năm (%)</span>
          <input value={rate} onChange={(event) => setRate(event.target.value)} inputMode="decimal" autoComplete="off" />
          <small className="field-hint">Hỏi ngân hàng của bạn</small>
        </label>
        <label className="field"><span>Số năm vay</span>
          <input value={years} onChange={(event) => setYears(event.target.value)} inputMode="numeric" autoComplete="off" />
          <small className="field-hint">Tối đa 50 năm</small>
        </label>
      </div>
      <p className="loan-result" role="status">
        {payment
          ? <>Khoảng <strong>{formatMoney(Math.round(payment / 1000) * 1000)}</strong> mỗi tháng, theo số bạn nhập và giữ nguyên lãi suất suốt kỳ vay.</>
          : "Nhập đủ ba ô để xem số tiền trả mỗi tháng."}
      </p>
    </section>
  );
}
