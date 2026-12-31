import { appointmentApi, appointmentTime } from "../../entities/appointment/api";
import type { AssistantProposal } from "../../services/api/chat/agentEvents";
import { session } from "../../services/api/core/session";
import { favoriteApi } from "../../services/api/favorite/favoriteApi";
import { saveListingDraft } from "./listingDraft";

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function propertyId(payload: Record<string, unknown>) {
  const id = Number(payload.property_id);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Đề nghị này thiếu mã tin. Hãy hỏi lại trợ lý.");
  return id;
}

/** Chạy việc người dùng vừa đồng ý bằng API và phiên của chính họ. Máy chủ AI không bao giờ nhận token. */
export async function runAction({ kind, payload }: AssistantProposal): Promise<string> {
  if (!session.token) throw new Error("Bạn cần đăng nhập trước, rồi bấm lại.");
  if (kind === "save_property") {
    await favoriteApi.set(propertyId(payload), true);
    return "Đã lưu tin. Xem lại ở mục Đã lưu.";
  }
  if (kind === "book_viewing") {
    const date = text(payload.date);
    const time = text(payload.time);
    const at = new Date(`${date}T${time}:00+07:00`).getTime();
    if (!Number.isFinite(at) || at <= Date.now()) throw new Error("Giờ hẹn đã qua. Hãy nói lại ngày giờ với trợ lý.");
    const booked = await appointmentApi.create(propertyId(payload), { date, time, note: text(payload.note).slice(0, 1000) });
    return `Đã đặt lịch ${appointmentTime(booked.scheduledAt)}. Người đăng nhận được tin nhắn của bạn.`;
  }
  saveListingDraft(payload);
  return "Đã điền sẵn vào form đăng tin. Mở form để kiểm tra và thêm ảnh.";
}
