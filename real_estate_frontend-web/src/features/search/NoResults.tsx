import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { State } from "../../components/ui/State";
import { apiParams } from "../../entities/need/needParams";
import type { FilterKey } from "../../entities/need/needParams";
import { propertyApi } from "../../services/api/property/propertyApi";

const RELAX: { keys: FilterKey[]; label: string }[] = [
  { keys: ["fromPrice", "toPrice"], label: "Bỏ giới hạn giá" },
  { keys: ["bedroomCount", "bathroomCount"], label: "Bỏ số phòng" },
  { keys: ["districtId", "address"], label: "Mở ra mọi khu vực" },
  { keys: ["title"], label: "Bỏ từ khóa tiêu đề" },
];

/** Chỉ mời nới tiêu chí khi cách đó thật sự có kết quả. */
export function NoResults({ params, onAsk, hrefWithout }: {
  params: URLSearchParams;
  onAsk: () => void;
  hrefWithout: (keys: FilterKey[]) => string;
}) {
  const query = params.toString();
  const [options, setOptions] = useState<{ keys: FilterKey[]; label: string; total: number }[]>([]);

  useEffect(() => {
    let active = true;
    const current = new URLSearchParams(query);
    const tries = RELAX.filter((option) => option.keys.some((key) => current.has(key))).slice(0, 3);
    Promise.all(tries.map(async (option) => {
      const next = new URLSearchParams(current);
      option.keys.forEach((key) => next.delete(key));
      const page = await propertyApi.list(apiParams(next, 1, 1)).catch(() => undefined);
      return { ...option, total: page?.totalItems || 0 };
    })).then((found) => { if (active) setOptions(found.filter((option) => option.total > 0)); });
    return () => { active = false; };
  }, [query]);

  return (
    <State icon={<Search />} title="Chưa có tin khớp hết yêu cầu"
      text={options.length ? "Bỏ bớt một tiêu chí là có tin để xem:" : "Bạn có thể xóa tiêu chí hoặc nhờ trợ lý AI tìm theo mô tả."}
      action={
        <div className="state-actions">
          {options.map((option) => (
            <Link key={option.label} className="button button-secondary" to={hrefWithout(option.keys)}>{option.label}: {option.total} tin</Link>
          ))}
          <button type="button" className="button button-secondary" onClick={onAsk}>Hỏi trợ lý AI</button>
          <Link className="text-link" to="/properties">Xóa hết tiêu chí</Link>
        </div>
      } />
  );
}
