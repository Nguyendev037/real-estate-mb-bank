import { useSyncExternalStore } from "react";

export const MAX_COMPARE = 3;
const KEY = "real-estate-web-compare";
const CHANGE = "compare-change";

const valid = (ids: unknown[]) => [...new Set(ids.map(Number))]
  .filter((id) => Number.isSafeInteger(id) && id > 0).slice(0, MAX_COMPARE);

function parse(raw: string | null): number[] {
  try {
    const value: unknown = JSON.parse(raw || "[]");
    return Array.isArray(value) ? valid(value) : [];
  } catch {
    return [];
  }
}

const snapshot = () => localStorage.getItem(KEY) || "[]";

function subscribe(sync: () => void) {
  const events = [CHANGE, "session-cleared", "storage"];
  events.forEach((name) => window.addEventListener(name, sync));
  return () => events.forEach((name) => window.removeEventListener(name, sync));
}

function save(ids: number[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(CHANGE));
}

export const parseCompareIds = (value: string | null) => valid((value || "").split(",").filter(Boolean));
const hrefFor = (ids: number[]) => `/compare?ids=${valid(ids).join(",")}`;

export function useCompare() {
  const ids = parse(useSyncExternalStore(subscribe, snapshot));
  return {
    ids,
    full: ids.length >= MAX_COMPARE,
    hrefFor,
    toggle: (id: number) => {
      const current = parse(snapshot());
      if (current.includes(id)) save(current.filter((item) => item !== id));
      else if (current.length < MAX_COMPARE) save([...current, id]);
    },
    clear: () => save([]),
  };
}
