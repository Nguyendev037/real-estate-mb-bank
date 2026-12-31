import { CalendarDays, Check, ChevronDown, CircleAlert, CircleCheck, CircleMinus, Clock3, FilePenLine, Heart, LoaderCircle } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import type { AssistantProposal, AssistantStep, ToolArtifact } from "../../services/api/chat/agentEvents";
import { session } from "../../services/api/core/session";

function Fields({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="assistant-fields">
      {rows.map(({ label, value }, index) => (
        <div key={index}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

function Artifact({ data, onOpen }: { data: ToolArtifact; onOpen: () => void }) {
  if (data.type === "breakdown") {
    return (
      <section className="assistant-card">
        <h3>{data.title || "Bảng tính"}</h3>
        <Fields rows={data.rows} />
        <p className="assistant-total"><span>Tổng</span><strong>{data.total}</strong></p>
        {data.note && <p className="assistant-note">{data.note}</p>}
      </section>
    );
  }
  return (
    <div className="assistant-comparison" tabIndex={0} role="region" aria-label="So sánh các tin">
      {/* role: cột hẹp đổi hàng thành lưới, trình duyệt sẽ bỏ nghĩa bảng nếu không ghi rõ. */}
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Tiêu chí</th>
            {data.items.map(({ property_id: id, title }) => (
              <th role="columnheader" scope="col" key={id}>
                <Link to={`/properties/${id}`} onClick={onOpen} title={title}>
                  <span>{title || `Tin #${id}`}</span>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {data.rows.map(({ label, values }, index) => {
            const different = new Set(values).size > 1;
            return (
              <tr role="row" key={index}>
                <th role="rowheader" scope="row">{label}</th>
                {data.items.map(({ property_id: id }, i) => (
                  <td role="cell" key={id}>{different ? <strong>{values[i]}</strong> : values[i]}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Steps({ steps, interrupted, onOpen }: {
  steps: AssistantStep[];
  interrupted: boolean;
  onOpen: () => void;
}) {
  const complete = steps.every((step) => step.status === "done");
  const list = (
    <ol className="assistant-steps" aria-label="Các bước thực hiện">
      {steps.map(({ id, status, label, summary }) => {
        const stopped = status === "running" && interrupted;
        const Icon = stopped ? CircleMinus : status === "running" ? LoaderCircle : status === "failed" ? CircleAlert : CircleCheck;
        const state = stopped ? "Đã dừng" : status === "failed" ? "Lỗi" : status === "running" ? "Đang làm" : "Đã xong";
        return (
          <li key={id} data-status={stopped ? "stopped" : status}>
            <Icon aria-hidden="true" />
            <div>
              <span className={status === "failed" || stopped ? undefined : "sr-only"}>{state}: </span>
              {label}
              {summary && <small>{summary}</small>}
            </div>
          </li>
        );
      })}
    </ol>
  );
  return (
    <>
      {complete ? (
        <details className="assistant-history">
          <summary><Check aria-hidden="true" />Đã làm {steps.length} bước<ChevronDown aria-hidden="true" /></summary>
          {list}
        </details>
      ) : list}
      {steps.map((step) => step.artifact && <Artifact key={step.id} data={step.artifact} onOpen={onOpen} />)}
    </>
  );
}

const statusInfo = {
  waiting: [Clock3, "Chờ bạn xác nhận"],
  running: [LoaderCircle, "Đang thực hiện…"],
  done: [CircleCheck, "Đã hoàn tất"],
  cancelled: [CircleMinus, "Đã bỏ qua"],
  failed: [CircleAlert, "Chưa thực hiện được"],
} as const;

export function Proposal({ proposal, decide, onOpen }: {
  proposal: AssistantProposal;
  decide: (approve: boolean) => void;
  onOpen: () => void;
}) {
  const { pathname, search, hash } = useLocation();
  const { title, fields, notice, result, status, kind } = proposal;
  const Icon = { book_viewing: CalendarDays, save_property: Heart, draft_listing: FilePenLine }[kind];
  const [Status, label] = statusInfo[status];
  return (
    <section className="assistant-card" data-status={status}>
      <h3><Icon aria-hidden="true" />{title}</h3>
      {fields.length > 0 && <Fields rows={fields} />}
      {notice && <p className="assistant-note">{notice}</p>}
      <p className="assistant-progress" role={status === "failed" ? "alert" : "status"}>
        <Status aria-hidden="true" />{result || label}
      </p>
      {(status === "waiting" || status === "failed") && (
        <div className="assistant-decisions">
          {session.token
            ? <button type="button" className="button button-primary button-small" onClick={() => decide(true)}>
                {status === "failed" ? "Thử lại" : "Đồng ý"}
              </button>
            : <Link className="button button-primary button-small" to={`/login?returnTo=${encodeURIComponent(pathname + search + hash)}`} onClick={onOpen}>
                Đăng nhập
              </Link>}
          <button type="button" className="button button-secondary button-small" onClick={() => decide(false)}>Bỏ qua</button>
        </div>
      )}
      {status === "done" && kind === "draft_listing" && (
        <Link className="text-link" to="/seller/post" onClick={onOpen}>Mở form đăng tin</Link>
      )}
    </section>
  );
}
