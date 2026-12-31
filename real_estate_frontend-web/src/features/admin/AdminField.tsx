import { useId } from "react";

export interface FieldSpec {
  name: string;
  label: string;
  type?: "text" | "number" | "email" | "tel" | "password" | "time" | "textarea" | "select" | "file";
  options?: { value: string | number; label: string }[];
  required?: boolean;
  hint?: string;
  wide?: boolean;
  readOnly?: boolean;
  step?: string;
  autoComplete?: string;
}

export function AdminField({ field, value, error }: { field: FieldSpec; value?: unknown; error?: string }) {
  const id = useId();
  const { name, label, type = "text", options, required, hint, wide, readOnly, step, autoComplete = "off" } = field;
  const initial = value === undefined || value === null ? "" : String(value);
  const shared = { id, name, required, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-note` : undefined };
  return (
    <div className={`field${wide || type === "textarea" ? " is-wide" : ""}`}>
      <label htmlFor={id}>{label}{!required && <span className="field-optional"> (không bắt buộc)</span>}</label>
      {type === "textarea" ? <textarea {...shared} rows={4} defaultValue={initial} />
        : type === "select" ? (
          <select {...shared} defaultValue={initial} key={options?.length} disabled={readOnly}>
            <option value="" disabled={required}>{options ? "Chọn" : "Đang tải…"}</option>
            {options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        ) : type === "file" ? <input {...shared} type="file" accept="image/jpeg,image/png" />
          : <input {...shared} type={type} step={step} min={type === "number" ? 0 : undefined} readOnly={readOnly} autoComplete={autoComplete} defaultValue={initial} />}
      {readOnly && type === "select" && <input type="hidden" name={name} value={initial} />}
      {(error || hint) && <p id={`${id}-note`} className={error ? "field-error" : "field-hint"}>{error || hint}</p>}
    </div>
  );
}
