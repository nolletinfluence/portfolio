import { clamp, onResize, onScrollFrame, prefersReducedMotion } from "@shared/lib";

const MIN_WIDTH = 960;
const PEEK = 14;
const GAP = 24;

export function initStack(list: HTMLElement): void {
  const cards = [...list.querySelectorAll<HTMLElement>(":scope > .work")];
  if (cards.length < 2) return;
  const media = matchMedia(`(min-width: ${MIN_WIDTH}px)`);
  const reduced = prefersReducedMotion();
  const tops: number[] = [];
  const progress: number[] = [];
  let size = "";

  const layout = () => {
    const on = media.matches;
    const key = `${on}:${innerHeight}:${list.offsetWidth}:${list.offsetHeight}`;
    if (key === size) return;
    size = key;
    list.classList.toggle("is-stack", on);
    if (!on) {
      for (const card of cards) card.style.removeProperty("--top");
      return;
    }
    const header = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 0;
    const heights = cards.map((card) => card.offsetHeight);
    cards.forEach((card, i) => {
      const top = Math.min(header + GAP + i * PEEK, innerHeight - (heights[i] ?? 0) - GAP);
      tops[i] = top;
      card.style.setProperty("--top", `${Math.round(top)}px`);
    });
    refresh();
  };

  const active = () => list.classList.contains("is-stack") && !reduced;

  const read = () => {
    if (!active()) return;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      progress[i] = next
        ? clamp(1 - (next.getBoundingClientRect().top - (tops[i + 1] ?? 0)) / card.offsetHeight, 0, 1)
        : 0;
    });
  };

  const write = () => {
    if (!active()) return;
    cards.forEach((card, i) => {
      if (cards[i + 1]) card.style.setProperty("--p", (progress[i] ?? 0).toFixed(3));
    });
  };

  const refresh = onScrollFrame({ read, write });
  media.addEventListener("change", layout);
  onResize(layout);
  new ResizeObserver(layout).observe(list);
  layout();
}
