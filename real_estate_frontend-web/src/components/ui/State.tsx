import type { ReactNode } from "react";

export function State({ icon, title, text, action, tone = "empty" }: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
  tone?: "empty" | "error";
}) {
  return (
    <div className={`state is-${tone}`} role={tone === "error" ? "alert" : undefined}>
      <div className="state-icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  );
}
