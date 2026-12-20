import { clamp, observeVisibility, onScrollFrame, prefersReducedMotion } from "@shared/lib";

const START = 0.85;
const END = 0.55;
const SOFT = 3;
const MARGIN = "10% 0px";
const EPSILON = 0.01;

export function initTextReveal(el: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const words = [...el.querySelectorAll<HTMLElement>(".w")];
  if (!words.length) return;
  let visible = false;
  let lit = 0;
  let painted = -1;

  const read = () => {
    if (!visible) return;
    const box = el.getBoundingClientRect();
    const from = innerHeight * START;
    const to = innerHeight * END - box.height;
    lit = clamp((from - box.top) / Math.max(from - to, 1), 0, 1) * (words.length + SOFT);
  };

  const write = () => {
    if (!visible || Math.abs(lit - painted) < EPSILON) return;
    painted = lit;
    words.forEach((word, i) => word.style.setProperty("--o", clamp((lit - i) / SOFT, 0, 1).toFixed(3)));
  };

  const refresh = onScrollFrame({ read, write });
  observeVisibility(
    el,
    (value) => {
      visible = value;
      refresh();
    },
    MARGIN,
  );
}
