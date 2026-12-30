import { Check, CircleHelp, Minus } from "lucide-react";
import { matchNeed } from "../../entities/need/matchNeed";
import { needMemory } from "../../entities/need/needMemory";
import { parseNeed } from "../../entities/need/parseNeed";
import type { Catalog } from "../../entities/need/parseNeed";
import type { Property } from "../../types";

const icons = { yes: Check, no: Minus, unknown: CircleHelp };

export function NeedMatch({ property, catalog, onAsk }: { property: Property; catalog: Catalog; onAsk: (question: string) => void }) {
  const sentence = needMemory.get();
  if (!sentence) return null;
  const { need, rest } = parseNeed(sentence, catalog);
  const matches = matchNeed(property, need, catalog);
  if (!matches.length && !rest) return null;
  return (
    <section className="detail-section need-match" aria-labelledby="need-match">
      <h2 id="need-match">Đối chiếu với nhu cầu của bạn</h2>
      <p>“{sentence}”</p>
      <ul>
        {matches.map((match) => {
          const Icon = icons[match.result];
          return <li key={match.label} className={`is-${match.result}`}><Icon aria-hidden="true" /><span><strong>{match.label}:</strong> {match.note}</span></li>;
        })}
        {rest && (
          <li className="is-unknown"><CircleHelp aria-hidden="true" />
            <span><strong>“{rest}”:</strong> <button type="button" className="text-link" onClick={() => onAsk(`Tin này có đáp ứng "${rest}" không?`)}>hỏi trợ lý AI</button></span>
          </li>
        )}
      </ul>
    </section>
  );
}
