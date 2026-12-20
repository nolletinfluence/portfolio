import { prefersReducedMotion } from "./motion";

const INTERVAL = 2800;
const SETTLE = 1400;

export function initWordRoll(root: ParentNode = document): void {
  if (prefersReducedMotion()) return;
  for (const box of root.querySelectorAll<HTMLElement>("[data-word-roll]")) mount(box);
}

function mount(box: HTMLElement): void {
  const items = [...box.querySelectorAll<HTMLElement>(".word-roll-item")];
  if (items.length < 2) return;
  let index = 0;
  let visible = false;
  let timer = 0;

  const step = () => {
    const prev = items[index];
    index = (index + 1) % items.length;
    const next = items[index];
    if (!prev || !next) return;
    prev.classList.replace("is-active", "is-out");
    next.classList.add("is-active");
    window.setTimeout(() => {
      prev.classList.add("is-reset");
      prev.classList.remove("is-out");
      void prev.offsetWidth;
      prev.classList.remove("is-reset");
    }, SETTLE);
  };

  const sync = () => {
    window.clearInterval(timer);
    if (visible && !document.hidden) timer = window.setInterval(step, INTERVAL);
  };

  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    sync();
  }).observe(box);
  document.addEventListener("visibilitychange", sync);
}
