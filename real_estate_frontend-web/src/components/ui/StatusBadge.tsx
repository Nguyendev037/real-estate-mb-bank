import type { ReactNode } from "react";
import { Check, CircleAlert, Clock3, Info, Minus } from "lucide-react";
import type { Tone } from "../../utils/format";

const icons = { neutral: Minus, ok: Check, warn: Clock3, info: Info, danger: CircleAlert };

export function StatusBadge({ tone, icon, children }: { tone: Tone; icon?: ReactNode; children: ReactNode }) {
  const Icon = icons[tone];
  return <span className={`status-badge is-${tone}`}>{icon ?? <Icon aria-hidden="true" />}{children}</span>;
}
