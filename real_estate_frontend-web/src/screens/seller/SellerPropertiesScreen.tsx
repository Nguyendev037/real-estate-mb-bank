import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pagination } from "../../components/ui/Pagination";
import { sellerApi } from "../../services/api/seller/sellerApi";
import type { Property, PropertyPage } from "../../types";
import { CircleAlert, House, Plus } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { Link } from "../../components/ui/Navigation";
import { SellerListings } from "../../features/seller-tools/SellerListings";

const post = (
  <Link className="button button-primary" to="/seller/post">
    <Plus /> Đăng tin mới
  </Link>
);

const filters = [
  ["", "Tất cả", ""],
  ["published", "Đang hiển thị", "Đang mở bán"],
  ["pending", "Chờ duyệt", "Chờ duyệt"],
  ["rejected", "Bị từ chối", "Từ chối"],
];

export function SellerProperties() {
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get("page") || 1);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const requestedLimit = Number(params.get("limit") || 6);
  const limit = [6, 12, 24].includes(requestedLimit) ? requestedLimit : 6;
  const [retry, setRetry] = useState(0);
  const [filter, , status] = filters.find(([key]) => key === params.get("status")) || filters[0];
  const [all, setAll] = useState<{ retry: number; items: Property[] }>();
  const requestKey = `${filter}:${page}:${limit}:${retry}`;
  const [result, setResult] = useState<{ key: string; data?: PropertyPage; error?: string }>();
  const loading = result?.key !== requestKey;
  const data = loading ? undefined : result?.data;

  useEffect(() => {
    let active = true;
    async function load() {
      if (!status) return sellerApi.listMyPropertiesPage(page, limit);
      const cached = all?.retry === retry;
      const items = cached ? all.items : await sellerApi.listMyProperties();
      if (active && !cached) setAll({ retry, items });
      const matches = items.filter((item) => item.status === status);
      return {
        content: matches.slice((page - 1) * limit, page * limit),
        totalItems: matches.length,
        totalPages: Math.ceil(matches.length / limit),
        currentPage: page,
      };
    }
    load()
      .then((data) => {
        if (!active) return;
        const lastPage = Math.max(1, data.totalPages);
        if (page > lastPage) {
          setParams(
            (current) => {
              const next = new URLSearchParams(current);
              next.set("page", String(lastPage));
              return next;
            },
            { replace: true },
          );
          return;
        }
        setResult({ key: requestKey, data });
      })
      .catch((error: unknown) => {
        if (active)
          setResult({ key: requestKey, error: error instanceof Error ? error.message : "Không tải được tin đăng." });
      });
    return () => {
      active = false;
    };
  }, [page, limit, requestKey, setParams, status, all, retry]);

  function pageUrl(nextPage: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(nextPage));
    next.set("limit", String(limit));
    return `?${next}`;
  }
  function changeFilter(key: string) {
    const next = new URLSearchParams(params);
    if (key) next.set("status", key);
    else next.delete("status");
    next.delete("page");
    setParams(next);
  }
  const refresh = () => setRetry((value) => value + 1);
  return (
    <div className="seller-list">
      <title>Tin đăng | Nhà Thật</title>
      <PageHeader title="Tin đăng" action={post} />
      <div className="seller-filters" role="group" aria-label="Lọc theo trạng thái">
        {filters.map(([key, label]) => (
          <button
            key={key}
            className={`chip ${filter === key ? "is-on" : ""}`}
            aria-pressed={filter === key}
            onClick={() => changeFilter(key)}
          >
            {label}
          </button>
        ))}
        <select
          aria-label="Số tin mỗi trang"
          value={limit}
          onChange={(event) => {
            const next = new URLSearchParams(params);
            next.set("limit", event.target.value);
            next.delete("page");
            setParams(next);
          }}
        >
          {[6, 12, 24].map((n) => (
            <option key={n} value={n}>
              {n} tin/trang
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <SkeletonRows />
      ) : result?.error ? (
        <State
          tone="error"
          icon={<CircleAlert />}
          title="Chưa tải được tin đăng"
          text={result.error}
          action={
            <button className="button button-secondary" onClick={refresh}>
              Thử lại
            </button>
          }
        />
      ) : data?.content.length ? (
        <>
          <p role="status">
            Hiển thị {(page - 1) * limit + 1}–{Math.min(page * limit, data.totalItems)} / {data.totalItems} tin
          </p>
          <SellerListings items={data.content} refresh={refresh} />
          <Pagination page={page} totalPages={data.totalPages} hrefFor={pageUrl} label="Phân trang tin đăng" />
        </>
      ) : filter ? (
        <State
          icon={<House />}
          title="Không có tin nào ở trạng thái này"
          text="Chọn trạng thái khác hoặc xem tất cả tin."
          action={
            <button className="button button-secondary" onClick={() => changeFilter("")}>
              Xem tất cả tin
            </button>
          }
        />
      ) : (
        <State
          icon={<House />}
          title="Bạn chưa đăng tin nào"
          text="Tin được nhân viên duyệt trước khi hiển thị."
          action={
            <Link className="button button-primary" to="/seller/post">
              Đăng tin đầu tiên
            </Link>
          }
        />
      )}
    </div>
  );
}
