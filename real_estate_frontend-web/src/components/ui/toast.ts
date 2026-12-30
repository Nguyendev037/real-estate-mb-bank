export interface ToastMessage {
  id: number;
  message: string;
  action?: { label: string; onClick: () => void };
}

const listeners = new Set<(item: ToastMessage) => void>();
let nextId = 0;

/** Chỉ báo việc đã xong. Lỗi phải hiện ngay tại chỗ xảy ra. */
export function toast(message: string, action?: ToastMessage["action"]) {
  const item = { id: ++nextId, message, action };
  listeners.forEach((listener) => listener(item));
}

export function onToast(listener: (item: ToastMessage) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
