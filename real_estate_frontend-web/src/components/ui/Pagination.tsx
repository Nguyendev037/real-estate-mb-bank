import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "./Navigation";

export function Pagination({ page, totalPages, hrefFor, label }: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  label: string;
}) {
  if (totalPages < 2) return null;
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((value) => value >= 1 && value <= totalPages);
  const step = (target: number, name: string, icon: ReactNode) => target >= 1 && target <= totalPages
    ? <Link to={hrefFor(target)} aria-label={name}>{icon}</Link>
    : <span className="is-disabled" aria-hidden="true">{icon}</span>;
  return (
    <nav className="pagination" aria-label={label}>
      {step(page - 1, "Trang trước", <ChevronLeft aria-hidden="true" />)}
      {pages.map((value, index) => [
        index > 0 && value - pages[index - 1] > 1 && <span aria-hidden="true" key={`gap-${value}`}>…</span>,
        <Link key={value} to={hrefFor(value)} aria-label={`Trang ${value}`} aria-current={value === page ? "page" : undefined}>{value}</Link>,
      ])}
      {step(page + 1, "Trang sau", <ChevronRight aria-hidden="true" />)}
    </nav>
  );
}
