import type { Property } from "../../../types";
import { request } from "../core/http";

const BASE = "/secure/admin";

export interface Page<T> { items: T[]; total: number; totalPages: number }
export interface Option { id: number; name: string }
export interface PersonOption extends Option { username: string }
export interface TodayShift { start: string; end: string; current: boolean; people: { name: string; self: boolean }[] }
export interface Workspace { name: string; avatar?: string; admin: boolean; waiting: number; today: TodayShift[] }
export interface Overview { live: number; users: number; interactions: number }
export type StatKind = "properties" | "users" | "interactions";

/** reviewVersion chống hai người cùng xử lý một tin: phải gửi lại đúng số đã nhận. */
export interface AdminProperty extends Property { reviewVersion?: number }

/** Kết quả trợ lý soát tin: chỉ nêu điểm cần xem kèm bằng chứng, người duyệt quyết định. */
export interface ReviewNote { code: string; title: string; detail: string; quote?: string; relatedId?: number; suggestion: string }
export interface PriceCheck { unitPrice: number; median: number; min: number; max: number; peerCount: number; scope: string; gapPercent: number; suspicious: boolean }
export interface ListingReview { notes: ReviewNote[]; price?: PriceCheck }

/** Nhân viên nhận việc, người đang trực và ít việc nhất đứng đầu. */
export interface Workload { id: number; name: string; username: string; onDuty: boolean; waiting: number }

export interface AdminUser {
  id: number; username: string; fullname?: string; email?: string; phone?: string; avatar?: string;
  roleId?: number; roleName?: string; roleCode?: string; status?: number;
}
export interface AdminInteraction {
  id: number; propertyId?: number; propertyTitle?: string; senderId?: number; senderFullname?: string; senderUsername?: string; senderPhone?: string;
  senderEmail?: string; receiverId?: number; receiverUsername?: string; interactionTypeId?: number; interactionTypeName?: string;
  message?: string; status?: number; createdDate?: string | number;
}
export interface CatalogItem { id: number; code: string; name: string; districtId?: number; districtName?: string }
export type CatalogKind = "types" | "categories" | "interaction-types" | "districts" | "wards" | "roles";

export interface StaffMember { id: number; name: string; username: string; email: string; enabled: boolean; active: boolean; shifts: number; version: number }
export interface ShiftCell { date: string; label: string; today: boolean; current: boolean; people: StaffMember[] }
export interface Shift { number: number; start: string; end: string; cells: ShiftCell[] }
export interface ScheduleWeek { start: string; end: string; source: string; sourceWeek?: string; preview: boolean; version: number; shifts: Shift[]; warning?: string }
export interface ShiftHours { version: number; firstStart: string; firstEnd: string; secondStart: string; secondEnd: string }
export interface Schedule { week: ScheduleWeek; editable: boolean; configuration?: ShiftHours }
export interface ShiftRange { from: string; to: string; days: number[]; shifts: number[]; remove: boolean }
export interface ShiftPreview extends ShiftRange { staffId: number; slots: { date: string; shift: number; exists: boolean }[]; versions: string }

const query = (values: Record<string, string | number | boolean | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value !== undefined && value !== "") search.set(key, String(value));
  return search.size ? `?${search}` : "";
};
const send = (method: string, path: string, body?: unknown) =>
  request<void>(BASE + path, { method, body: body === undefined ? undefined : JSON.stringify(body) });

/** Tin, liên hệ và tài khoản đều giao được cho nhân viên theo cùng một cách. */
export type Assignable = "properties" | "interactions" | "users";

export const adminApi = {
  workspace: () => request<Workspace>(`${BASE}/workspace`),
  overview: () => request<Overview>(`${BASE}/overview`),
  stats: (kind: StatKind, year: number) => request<{ data: number[] }>(`${BASE}/stats${query({ kind, year })}`),

  properties: (filters: Record<string, string | number | boolean | undefined>) => request<Page<AdminProperty>>(`${BASE}/properties${query(filters)}`),
  propertyCounts: () => request<Record<string, number>>(`${BASE}/properties/counts`),
  property: (id: number) => request<AdminProperty>(`${BASE}/properties/${id}`),
  reviewListing: (id: number) => request<ListingReview>(`${BASE}/properties/${id}/review`),
  saveProperty: (property: Partial<AdminProperty>) => send("POST", "/properties", property),
  removeProperty: (id: number) => send("DELETE", `/properties/${id}`),

  interactions: (filters: Record<string, string | number | undefined>) => request<Page<AdminInteraction>>(`${BASE}/interactions${query(filters)}`),
  saveInteraction: (interaction: Partial<AdminInteraction>) => send("POST", "/interactions", interaction),
  removeInteraction: (id: number) => send("DELETE", `/interactions/${id}`),

  users: (filters: Record<string, string | number | undefined>) => request<Page<AdminUser>>(`${BASE}/users${query(filters)}`),
  people: () => request<PersonOption[]>(`${BASE}/users/options`),
  workload: () => request<Workload[]>(`${BASE}/staff/workload`),
  saveUser: (form: FormData) => request<void>(`${BASE}/users`, { method: "POST", body: form }),
  removeUser: (id: number) => send("DELETE", `/users/${id}`),

  assigned: (kind: Assignable, id: number) => request<number[]>(`${BASE}/${kind}/${id}/staff`),
  assign: (kind: Assignable, id: number, staffIds: number[]) => send("PUT", `/${kind}/${id}/staff`, { staffIds }),

  catalog: (kind: CatalogKind) => request<CatalogItem[]>(`${BASE}/catalogs/${kind}`),
  saveCatalogItem: (kind: CatalogKind, item: Partial<CatalogItem>) => send("POST", `/catalogs/${kind}`, item),
  removeCatalogItem: (kind: CatalogKind, id: number) => send("DELETE", `/catalogs/${kind}/${id}`),

  staff: (filters: Record<string, string | undefined>) => request<StaffMember[]>(`${BASE}/staff${query(filters)}`),
  saveStaffProfile: (id: number, profile: { email: string; enabled: boolean; version: number }) => send("PUT", `/staff/${id}/profile`, profile),
  previewShifts: (id: number, range: ShiftRange) => request<ShiftPreview>(`${BASE}/staff/${id}/assignments/preview`, { method: "POST", body: JSON.stringify(range) }),
  assignShifts: (id: number, range: ShiftRange & { versions: string }) => request<{ message: string }>(`${BASE}/staff/${id}/assignments`, { method: "POST", body: JSON.stringify(range) }),
  schedule: (week?: string) => request<Schedule>(`${BASE}/schedule${query({ week })}`),
  copyWeek: (body: { week: string; version: number; empty: boolean }) => send("POST", "/schedule/copy", body),
  saveShiftHours: (hours: ShiftHours) => send("PUT", "/schedule/configuration", hours),
};
