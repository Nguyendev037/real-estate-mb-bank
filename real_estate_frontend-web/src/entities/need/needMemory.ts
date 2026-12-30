const KEY = "real-estate-web-need";

/** Câu tìm gần nhất của phiên này, để trang chi tiết đối chiếu lại. */
export const needMemory = {
  get: () => sessionStorage.getItem(KEY) || "",
  set(sentence: string) {
    if (sentence) sessionStorage.setItem(KEY, sentence);
    else sessionStorage.removeItem(KEY);
  },
};
