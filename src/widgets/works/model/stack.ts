import { clamp, prefersReducedMotion } from "@shared/lib";

const MIN_WIDTH = 960;
const PEEK = 14;
const GAP = 24;

export function initStack(list: HTMLElement): void {
  const cards = [...list.querySelectorAll<HTMLElement>(":scope > .work")];
  if (cards.length < 2) return;
  const media = matchMedia(`(min-width: ${MIN_WIDTH}px)`);
  const reduced = prefersReducedMotion();
  const tops: number[] = [];

  const layout = () => {
    const on = media.matches;
    list.classList.toggle("is-stack", on);
    if (!on) {
      for (const card of cards) card.style.removeProperty("--top");
      return;
    }
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 72;
    cards.forEach((card, i) => {
      const base = header + GAP + i * PEEK;
      const top = Math.min(base, innerHeight - card.offsetHeight - GAP);
      tops[i] = top;
      card.style.setProperty("--top", `${Math.round(top)}px`);
    });
    update();
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    if (!list.classList.contains("is-stack") || reduced) return;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const distance = next.getBoundingClientRect().top - (tops[i + 1] ?? 0);
      const p = clamp(1 - distance / card.offsetHeight, 0, 1);
      card.style.setProperty("--p", p.toFixed(3));
    });
  };

  addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  addEventListener("resize", layout, { passive: true });
  media.addEventListener("change", layout);
  new ResizeObserver(layout).observe(list);
  layout();
}
