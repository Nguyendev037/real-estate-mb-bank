import type { ApiEnvelope, Property } from "../../../types";
import { request } from "../core/http";
import { session } from "../core/session";

const FAVORITES_KEY = "real-estate-web-favorites";

export const favoriteStore = {
  get(): number[] {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]") as number[];
    } catch {
      return [];
    }
  },
  set(ids: number[]) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event("favorites-change"));
  },
};

export const favoriteApi = {
  async list(): Promise<Property[]> {
    const token = session.token;
    const generation = session.generation;
    const response = await request<ApiEnvelope<Property[]>>(
      "/secure/favorite-properties",
    );
    const properties = response.data || [];
    if (session.token === token && session.generation === generation) {
      favoriteStore.set(properties.map((property) => property.id));
    }
    return properties;
  },

  async set(propertyId: number, saved: boolean): Promise<number[]> {
    const token = session.token;
    const generation = session.generation;
    // API ghi đè cả danh sách, nên phải lấy bản mới nhất trước khi gộp. Lấy lỗi thì dừng, không ghi.
    const ids = new Set((await favoriteApi.list()).map((property) => property.id));
    if (session.token !== token || session.generation !== generation) throw new Error("Phiên đăng nhập đã thay đổi. Hãy thử lại.");
    if (saved) ids.add(propertyId);
    else ids.delete(propertyId);
    const propertyIds = [...ids];
    await request<ApiEnvelope<unknown>>("/secure/favorite-properties", {
      method: "POST",
      body: JSON.stringify({ propertyIds }),
    });
    if (session.token === token && session.generation === generation) favoriteStore.set(propertyIds);
    return propertyIds;
  },
};
