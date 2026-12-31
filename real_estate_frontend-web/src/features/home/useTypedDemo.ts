import { useEffect, useState } from "react";

const TYPE_MS = 42;
const HOLD_MS = 4200;

/** Gõ lần lượt từng câu mẫu. Dừng ở đâu thì giữ nguyên chữ ở đó. */
export function useTypedDemo(sentences: string[], running: boolean) {
  const [state, setState] = useState({ index: 0, length: 0 });
  const sentence = sentences[state.index % (sentences.length || 1)] || "";
  const done = state.length >= sentence.length;
  useEffect(() => {
    if (!running || !sentence) return;
    const timer = window.setTimeout(
      () => setState(done ? { index: state.index + 1, length: 0 } : { index: state.index, length: state.length + 1 }),
      done ? HOLD_MS : TYPE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [running, sentence, done, state]);
  return sentence.slice(0, state.length);
}
