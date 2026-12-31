import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Check, CircleAlert, CircleHelp, List, Map as MapIcon, MessageCircleQuestion, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { Pagination } from "../../components/ui/Pagination";
import { PropertyCard } from "../../components/property/PropertyCard";
import { RentCard } from "../../components/property/RentCard";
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
import { FilterRail } from "../../features/search/FilterRail";
import { KindTabs } from "../../features/search/KindTabs";
import { NeedBox } from "../../features/search/NeedBox";
import { NoResults } from "../../features/search/NoResults";
import { useNavigate } from "../../hooks/useNavigate";
import { propertyApi } from "../../services/api/property/propertyApi";
import type { Property, PropertyPage } from "../../types";
import { formatMoney } from "../../utils/format";

const PropertyMap = lazy(async () => ({ default: (await import("../../components/property/PropertyMap")).PropertyMap }));
const PAGE_SIZE = 12;
const INTRO = {
  "": { title: "Tất cả tin đang hiển thị", note: "Tin mua bán và cho thuê đã qua người duyệt." },
  "1": { title: "Nhà đang bán", note: "Tin bán đã qua người duyệt." },
  "2": { title: "Nhà cho thuê", note: "Giá trên tin là giá mỗi tháng." },
};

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
  const { catalog, properties } = useCatalog();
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

  function hrefWith(key: FilterKey, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    // Giá mua và giá thuê khác thang, giữ lại chỉ ra 0 tin. Khu vực gõ bằng chữ nhường cho quận đã chọn.
    if (key === "typeId") { next.delete("fromPrice"); next.delete("toPrice"); }
    if (key === "districtId") next.delete("address");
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

  const type = (["1", "2"].includes(params.get("typeId") || "") ? params.get("typeId") : "") as keyof typeof INTRO;
  const renting = type === "2";
  // Chưa chọn gì ngoài mua hay thuê thì dùng tên trang, không ghép tiêu chí.
  const plain = filters.every((filter) => filter.keys[0] === "typeId");
  const prices = type ? properties.filter((property) => String(property.typeId) === type && property.price).map((property) => property.price!) : [];
  const priceSpan = prices.length > 1 && plain ? `Đang có từ ${formatMoney(Math.min(...prices))} đến ${formatMoney(Math.max(...prices))}.` : "";

  const askCurrent = () => ask(draft.text.trim() || heading ? { question: draft.text.trim() || heading, send: true } : undefined);

  return (
    <div className={`search-page${renting ? " is-rent" : ""}`}>
      <title>{`${plain ? INTRO[type].title : heading} | Nhà Thật`}</title>
      <div className="search-top">
        <div className="container">
        <header className="search-heading">
          <h1>{plain ? INTRO[type].title : heading}</h1>
          <p>{priceSpan ? `${INTRO[type].note} ${priceSpan}` : INTRO[type].note}</p>
        </header>
        <NeedBox size="bar" submitted={sentence} text={draft.text} onText={(text) => setDraft({ source: sentence, text })} catalog={catalog}
          onSearch={search} onAsk={(question) => ask(question ? { question, send: true } : undefined)} />
        <KindTabs catalog={catalog} properties={properties} params={params} hrefWith={hrefWith} />
        </div>
      </div>

      <div className="container search-body">
        {properties.length > 0 && (
          <FilterRail params={params} catalog={catalog} properties={properties} hrefWith={hrefWith} onMore={() => setFiltersOpen(true)}
            onPrice={(price) => navigate(hrefWith("toPrice", price ? String(price) : ""))} />
        )}
        <div className="search-main">
        <div className="search-chips">
          <p role="status">{loading && !page ? "Đang tìm…" : page ? `${page.totalItems} tin${page.totalItems ? ", mới nhất trước" : ""}` : ""}</p>
          {filters.map((filter) => (
            <Link key={filter.keys[0]} className="chip" to={hrefWithout(filter.keys)} aria-label={`Bỏ tiêu chí ${filter.label}`}>
              {filter.label}<X aria-hidden="true" />
            </Link>
          ))}
          <button type="button" className="button button-secondary button-small filter-button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
            <SlidersHorizontal aria-hidden="true" /> Bộ lọc{filters.length ? ` (${filters.length})` : ""}
          </button>
          {mappable && (
            <button type="button" className="button button-secondary button-small" aria-pressed={mapView} onClick={() => setMapView((value) => !value)}>
              {mapView ? <List aria-hidden="true" /> : <MapIcon aria-hidden="true" />}{mapView ? "Xem danh sách" : "Xem bản đồ"}
            </button>
          )}
        </div>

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
            <div className={renting ? "rent-list" : "property-grid"}>
              {page.content.map((property, index) => renting ? (
                <RentCard key={property.id} property={property} priority={index < 2}>
                  <Extras property={property} need={need} />
                  <CompareToggle propertyId={property.id} />
                  <button type="button" className="text-link" onClick={() => ask({ property: { id: property.id, title: property.title } })}>
                    <MessageCircleQuestion aria-hidden="true" /> Hỏi AI về tin này
                  </button>
                </RentCard>
              ) : (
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
      </div>
      <CompareBar />
      <FilterDialog open={filtersOpen} onClose={() => setFiltersOpen(false)} params={params} catalog={catalog} onApply={applyFilters} />
    </div>
  );
}
