import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Check, CircleAlert, CircleHelp, List, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { Pagination } from "../../components/ui/Pagination";
import { PropertyCard } from "../../components/property/PropertyCard";
import { SkeletonBlock, SkeletonCards } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { matchExtras } from "../../entities/need/matchNeed";
import { needMemory } from "../../entities/need/needMemory";
import { activeFilters, apiParams, areaLabel, describeFilters, searchPath } from "../../entities/need/needParams";
import type { FilterKey } from "../../entities/need/needParams";
import { parseNeed } from "../../entities/need/parseNeed";
import type { Need, ParsedNeed } from "../../entities/need/parseNeed";
import { useCatalog } from "../../entities/need/useCatalog";
import { useAssistant } from "../../features/assistant/context";
import { CompareBar } from "../../features/compare/CompareBar";
import { CompareToggle } from "../../features/compare/CompareToggle";
import { FilterDialog } from "../../features/search/FilterDialog";
import { NeedBox } from "../../features/search/NeedBox";
import { NoResults } from "../../features/search/NoResults";
import { useNavigate } from "../../hooks/useNavigate";
import { propertyApi } from "../../services/api/property/propertyApi";
import type { Property, PropertyPage } from "../../types";

const PropertyMap = lazy(async () => ({ default: (await import("../../components/property/PropertyMap")).PropertyMap }));
const PAGE_SIZE = 12;

function Extras({ property, need }: { property: Property; need: Need }) {
  const matches = matchExtras(property, need);
  if (!matches.length) return null;
  return (
    <ul className="card-matches">
      {matches.map((match) => (
        <li key={match.label} className={match.result === "yes" ? "is-yes" : undefined}>
          {match.result === "yes" ? <Check aria-hidden="true" /> : <CircleHelp aria-hidden="true" />}
          {match.label}: {match.note}
        </li>
      ))}
    </ul>
  );
}

export function PropertiesPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { ask } = useAssistant();
  const { catalog } = useCatalog();
  const [loaded, setLoaded] = useState<{ query: string; page?: PropertyPage }>();
  const [attempt, setAttempt] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mapView, setMapView] = useState(false);
  const [selected, setSelected] = useState<number>();

  const sentence = params.get("q") || "";
  const [draft, setDraft] = useState({ source: sentence, text: sentence });
  if (draft.source !== sentence) setDraft({ source: sentence, text: sentence });

  // Trang chi tiết đối chiếu với đúng câu của lần tìm này, không phải câu cũ.
  useEffect(() => needMemory.set(sentence), [sentence]);

  const query = apiParams(params, PAGE_SIZE).toString();
  const request = `${query}#${attempt}`;
  useEffect(() => {
    let active = true;
    propertyApi.list(new URLSearchParams(request.split("#")[0]))
      .then((page) => { if (active) setLoaded({ query: request, page }); })
      .catch(() => { if (active) setLoaded({ query: request }); });
    return () => { active = false; };
  }, [request]);

  const loading = loaded?.query !== request;
  const page = loaded?.page;
  const failed = !loading && !page;
  const filters = activeFilters(params, catalog);
  const { need, rest } = useMemo(() => parseNeed(sentence, catalog), [sentence, catalog]);
  const heading = describeFilters(filters);
  const mappable = page?.content.some((property) => property.latitude != null && property.longitude != null);

  /** Câu trong ô phải nói đúng những gì còn đang lọc và đối chiếu. */
  function rewriteSentence(next: URLSearchParams) {
    const kept = [describeFilters(activeFilters(next, catalog)), areaLabel(need), need.legal, rest].filter(Boolean).join(", ");
    if (kept) next.set("q", kept);
    else next.delete("q");
  }

  function hrefWithout(keys: FilterKey[]) {
    const next = new URLSearchParams(params);
    keys.forEach((key) => next.delete(key));
    next.delete("page");
    if (sentence) rewriteSentence(next);
    return `/properties${next.size ? `?${next}` : ""}`;
  }

  function hrefForPage(target: number) {
    const next = new URLSearchParams(params);
    if (target > 1) next.set("page", String(target));
    else next.delete("page");
    return `/properties${next.size ? `?${next}` : ""}`;
  }

  function search(parsed: ParsedNeed, text: string) {
    navigate(searchPath(parsed, text));
  }

  function applyFilters(next: URLSearchParams) {
    setFiltersOpen(false);
    rewriteSentence(next);
    navigate(`/properties${next.size ? `?${next}` : ""}`);
  }

  const askCurrent = () => ask(draft.text.trim() || heading ? { question: draft.text.trim() || heading, send: true } : undefined);

  return (
    <div className="page-shell search-page">
      <title>{`${heading || "Tìm nhà"} | Nhà Thật`}</title>
      <div className="container">
        <NeedBox size="bar" submitted={sentence} text={draft.text} onText={(text) => setDraft({ source: sentence, text })} catalog={catalog}
          onSearch={search} onAsk={(question) => ask(question ? { question, send: true } : undefined)} />

        <div className="search-chips">
          {filters.map((filter) => (
            <Link key={filter.keys[0]} className="chip" to={hrefWithout(filter.keys)} aria-label={`Bỏ tiêu chí ${filter.label}`}>
              {filter.label}<X aria-hidden="true" />
            </Link>
          ))}
          <button type="button" className="button button-secondary button-small" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
            <SlidersHorizontal aria-hidden="true" /> Bộ lọc{filters.length ? ` (${filters.length})` : ""}
          </button>
        </div>

        <header className="search-heading">
          <div>
            <h1>{heading || "Tất cả tin đang hiển thị"}</h1>
            <p role="status">{loading && !page ? "Đang tìm…" : page?.totalItems ? `${page.totalItems} tin, mới nhất trước` : page ? "0 tin" : ""}</p>
          </div>
          {mappable && (
            <button type="button" className="button button-secondary button-small" aria-pressed={mapView} onClick={() => setMapView((value) => !value)}>
              {mapView ? <List aria-hidden="true" /> : <MapIcon aria-hidden="true" />}{mapView ? "Xem danh sách" : "Xem bản đồ"}
            </button>
          )}
        </header>

        {failed ? (
          <State tone="error" icon={<CircleAlert />} title="Chưa tải được danh sách"
            text="Kiểm tra kết nối mạng rồi thử lại. Tiêu chí của bạn vẫn còn."
            action={<button type="button" className="button button-secondary" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>} />
        ) : !page ? (
          <SkeletonCards count={6} />
        ) : !page.content.length ? (
          <NoResults params={params} onAsk={askCurrent} hrefWithout={hrefWithout} />
        ) : (
          <div className={`search-results${mapView && mappable ? " with-map" : ""}`} aria-busy={loading}>
            <div className="property-grid">
              {page.content.map((property, index) => (
                <PropertyCard key={property.id} property={property} priority={index < 3}>
                  <Extras property={property} need={need} />
                  <CompareToggle propertyId={property.id} />
                </PropertyCard>
              ))}
            </div>
            {mapView && mappable && (
              <Suspense fallback={<SkeletonBlock />}>
                <PropertyMap properties={page.content} selectedId={selected} onSelect={setSelected} />
              </Suspense>
            )}
          </div>
        )}
        {page && !failed && <Pagination page={page.currentPage} totalPages={page.totalPages} hrefFor={hrefForPage} label="Các trang kết quả" />}
      </div>
      <CompareBar />
      <FilterDialog open={filtersOpen} onClose={() => setFiltersOpen(false)} params={params} catalog={catalog} onApply={applyFilters} />
    </div>
  );
}
