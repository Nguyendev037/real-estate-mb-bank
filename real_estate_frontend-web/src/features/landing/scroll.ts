import { useEffect, useRef, useState } from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Cảnh dính: phần tử con đầu tiên đứng yên trong lúc phần chứa nó trôi qua.
 * Ghi tiến độ 0..1 vào --p cho CSS, và trả về nấc nguyên để React chỉ render khi nội dung thật sự đổi.
 * Người chọn giảm chuyển động thấy ngay nấc cuối.
 */
export function usePinned(steps: number) {
  const scene = useRef<HTMLElement>(null);
  const [step, setStep] = useState(() => calm() ? steps : 0);
  useEffect(() => {
    const outer = scene.current;
    const stage = outer?.firstElementChild;
    if (!outer || !stage || calm()) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const around = outer.getBoundingClientRect();
      const fixed = stage.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (fixed.top - around.top) / Math.max(1, around.height - fixed.height)));
      outer.style.setProperty("--p", progress.toFixed(4));
      setStep(Math.round(progress * steps));
    };
    const plan = () => { frame ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", plan, { passive: true });
    window.addEventListener("resize", plan);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", plan);
      window.removeEventListener("resize", plan);
    };
  }, [steps]);
  return { scene, step };
}

/** Mục nào đang đi qua khoảng giữa màn hình thì mục đó đang được kể. */
export function useCentered() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(items.indexOf(entry.target));
    }), { rootMargin: "-58% 0px -42% 0px" });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return { list, active };
}
