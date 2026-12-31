import { useSyncExternalStore } from "react";
import { session } from "../services/api/core/session";

/** Đọc vai trò trong token, chỉ để chọn giao diện. Quyền thật do backend kiểm tra ở từng API. */
export function readRole(): string {
  try {
    const { role } = JSON.parse(atob((session.token || "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof role === "string" ? role : "";
  } catch {
    return "";
  }
}

export const worksInAdmin = (role: string) => role === "ROLE_ADMIN" || role === "ROLE_STAFF";

function subscribe(sync: () => void) {
  addEventListener("session-change", sync);
  return () => removeEventListener("session-change", sync);
}

export const useRole = () => useSyncExternalStore(subscribe, readRole);
