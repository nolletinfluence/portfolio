import { clamp, prefersReducedMotion } from "@shared/lib";

const START = 0.85;
const END = 0.55;
const SOFT = 3;

export function initTextReveal(el: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const words = [...el.querySelectorAll<HTMLElement>(".w")];
  if (!words.length) return;
  let visible = false;
  let ticking = false;
  let last = -1;

  const update = () => {
    ticking = false;
    const box = el.getBoundingClientRect();
    const from = innerHeight * START;
    const to = innerHeight * END - box.height;
    const progress = clamp((from - box.top) / Math.max(from - to, 1), 0, 1);
    const lit = progress * (words.length + SOFT);
    if (Math.abs(lit - last) < 0.01) return;
    last = lit;
    words.forEach((word, i) => {
      word.style.setProperty("--o", clamp((lit - i) / SOFT, 0, 1).toFixed(3));
    });
  };

  const onScroll = () => {
    if (!visible || ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  new IntersectionObserver(
    ([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) update();
    },
    { rootMargin: "10% 0px" },
  ).observe(el);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  update();
}
