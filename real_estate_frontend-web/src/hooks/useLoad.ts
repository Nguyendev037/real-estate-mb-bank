import { useCallback, useEffect, useRef, useState } from "react";

/** Tải lại khi key đổi. Trong lúc tải vẫn giữ dữ liệu cũ để bảng không nháy; kết quả về trễ của lượt trước bị bỏ. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ id: string; data?: T; error?: string }>();
  const latest = useRef(load);
  useEffect(() => { latest.current = load; });
  const id = `${key}#${revision}`;
  useEffect(() => {
    let active = true;
    latest.current()
      .then((data) => { if (active) setResult({ id, data }); })
      .catch((error: unknown) => { if (active) setResult({ id, error: error instanceof Error ? error.message : "Không tải được dữ liệu." }); });
    return () => { active = false; };
  }, [id]);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  return { data: result?.data, error: result?.id === id ? result.error : undefined, loading: result?.id !== id, reload };
}
