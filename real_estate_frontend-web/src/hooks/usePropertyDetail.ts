import { useEffect, useState } from "react";
import { peekProperty, propertyApi } from "../services/api/property/propertyApi";
import { sellerApi } from "../services/api/seller/sellerApi";
import type { Property } from "../types";

type Result = { key: string; property?: Property; failed?: boolean; missing?: boolean };

export function usePropertyDetail(id: string, owned = false) {
  const key = `${owned}:${id}`;
  const [result, setResult] = useState<Result>({ key });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const load = owned ? sellerApi.get(Number(id)) : propertyApi.getById(id);
    load.then((property) => {
      if (!cancelled) setResult({ key, property });
    }).catch((error: unknown) => {
      if (cancelled) return;
      const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
      // Không có mã trạng thái nghĩa là đã tìm trong danh sách công khai mà không thấy.
      setResult({ key, failed: true, missing: status === 404 || status === undefined });
    });
    return () => { cancelled = true; };
  }, [id, owned, key, attempt]);

  // Kết quả của trang trước không bao giờ được hiện cho trang này.
  const current = result.key === key ? result : { key };
  return {
    ...current,
    property: current.property || (owned || current.failed ? undefined : peekProperty(Number(id))),
    retry: () => { setResult({ key }); setAttempt((value) => value + 1); },
  };
}
