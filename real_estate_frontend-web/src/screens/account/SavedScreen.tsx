import { useEffect, useState } from "react";
import { Bookmark, CircleAlert } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { PropertyCard } from "../../components/property/PropertyCard";
import { SkeletonCards } from "../../components/ui/Skeleton";
import { State } from "../../components/ui/State";
import { toast } from "../../components/ui/toast";
import { CompareBar } from "../../features/compare/CompareBar";
import { CompareToggle } from "../../features/compare/CompareToggle";
import { favoriteApi, favoriteStore } from "../../services/api/favorite/favoriteApi";
import type { Property } from "../../types";

export function SavedPage() {
  const [items, setItems] = useState<Property[]>();
  const [savedIds, setSavedIds] = useState(favoriteStore.get);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    favoriteApi.list()
      .then((properties) => { if (active) { setItems(properties); setSavedIds(properties.map((property) => property.id)); } })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    let before = favoriteStore.get();
    const sync = () => {
      const now = favoriteStore.get();
      const removed = before.filter((id) => !now.includes(id));
      before = now;
      setSavedIds(now);
      if (removed.length !== 1) return;
      toast("Đã bỏ lưu tin.", {
        label: "Hoàn tác",
        onClick: () => { favoriteApi.set(removed[0], true).catch(() => toast("Chưa hoàn tác được. Hãy lưu lại từ trang tin.")); },
      });
    };
    addEventListener("favorites-change", sync);
    return () => removeEventListener("favorites-change", sync);
  }, []);

  const visible = items?.filter((property) => savedIds.includes(property.id));
  return (
    <div className="page-shell">
      <title>Tin đã lưu | Nhà Thật</title>
      <div className="container">
        <PageHeader title="Tin đã lưu" description={visible?.length ? `${visible.length} tin` : undefined} />
        {failed ? (
          <State tone="error" icon={<CircleAlert />} title="Chưa tải được tin đã lưu" text="Kiểm tra kết nối mạng rồi thử lại. Tin bạn lưu vẫn còn."
            action={<button type="button" className="button button-secondary" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>Thử lại</button>} />
        ) : !visible ? (
          <SkeletonCards count={3} />
        ) : visible.length ? (
          <div className="property-grid">
            {visible.map((property, index) => (
              <PropertyCard key={property.id} property={property} priority={index < 3}><CompareToggle propertyId={property.id} /></PropertyCard>
            ))}
          </div>
        ) : (
          <State icon={<Bookmark />} title="Bạn chưa lưu tin nào" text="Bấm dấu trang trên một tin để giữ lại và so sánh sau."
            action={<Link className="button button-primary" to="/properties">Tìm nhà</Link>} />
        )}
      </div>
      <CompareBar />
    </div>
  );
}
