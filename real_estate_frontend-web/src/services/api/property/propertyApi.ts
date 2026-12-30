import type { ApiEnvelope, Property, PropertyPage } from "../../../types";
import { request } from "../core/http";
import { session } from "../core/session";

// Tin vừa hiện trong danh sách, để trang chi tiết vẽ được ngay trong lúc tải bản đầy đủ.
const seen = new Map<number, Property>();
window.addEventListener("session-cleared", () => seen.clear());

export const peekProperty = (id: number) => seen.get(id);

export const propertyApi = {
  async list(params: URLSearchParams): Promise<PropertyPage> {
    const response = await request<ApiEnvelope<PropertyPage>>(
      `/properties?${params.toString()}`,
    );
    if (!response.data) throw new Error("Phản hồi danh sách không hợp lệ.");
    response.data.content.forEach((property) => seen.set(property.id, property));
    return response.data;
  },

  async getById(id: string): Promise<Property> {
    if (session.token) {
      const response = await request<ApiEnvelope<Property>>(
        `/secure/properties/${id}`,
      );
      if (response.data) return response.data;
    }
    // Khách chưa đăng nhập chỉ có API danh sách, nên dùng lại tin đã tải nếu có.
    const known = seen.get(Number(id));
    if (known) return known;
    const page = await propertyApi.list(new URLSearchParams({ page: "1", limit: "200" }));
    const property = page.content.find((item) => item.id === Number(id));
    if (!property) throw new Error("Tin này không còn hiển thị.");
    return property;
  },
};
