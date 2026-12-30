const items = (count: number) => Array.from({ length: count }, (_, index) => index);

export function SkeletonCards({ count = 6 }: { count?: number }) {
  return (
    <div className="property-grid" role="status">
      <span className="sr-only">Đang tải…</span>
      {items(count).map((index) => (
        <div className="skeleton-card" aria-hidden="true" key={index}>
          <div className="skeleton" /><div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="skeleton-rows" role="status">
      <span className="sr-only">Đang tải…</span>
      {items(count).map((index) => (
        <div className="skeleton-row" aria-hidden="true" key={index}>
          <div className="skeleton" /><div><div className="skeleton" /><div className="skeleton" /></div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div role="status">
      <span className="sr-only">Đang tải…</span>
      <div className={`skeleton skeleton-block ${className}`} aria-hidden="true" />
    </div>
  );
}
