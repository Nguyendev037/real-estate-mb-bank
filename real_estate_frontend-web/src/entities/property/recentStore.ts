import { useSyncExternalStore } from "react";

const KEY = "real-estate-web-recent";
const CHANGE = "recent-change";
const MAX = 8;

const snapshot = () => localStorage.getItem(KEY) || "[]";

function parse(raw: string): number[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id): id is number => Number.isSafeInteger(id) && id > 0).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function save(ids: number[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(sync: () => void) {
  const events = [CHANGE, "storage"];
  events.forEach((name) => window.addEventListener(name, sync));
  return () => events.forEach((name) => window.removeEventListener(name, sync));
}

// Máy dùng chung: đăng xuất thì không để lại tin người trước đã xem.
window.addEventListener("session-cleared", () => { if (snapshot() !== "[]") save([]); });

/** Tin vừa mở, chỉ lưu trên máy của người xem. */
export const recentStore = {
  add: (id: number) => save([id, ...parse(snapshot()).filter((item) => item !== id)].slice(0, MAX)),
};

export const useRecentIds = () => parse(useSyncExternalStore(subscribe, snapshot));
