import { forceReflow, observeHold, observeVisibility, prefersReducedMotion } from "./motion";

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
  let held = false;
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
      forceReflow(prev);
      prev.classList.remove("is-reset");
    }, SETTLE);
  };

  const sync = () => {
    window.clearInterval(timer);
    if (visible && !held && !document.hidden) timer = window.setInterval(step, INTERVAL);
  };

  observeVisibility(box, (value) => {
    visible = value;
    sync();
  });
  observeHold(box.closest<HTMLElement>("h1, h2") ?? box, (value) => {
    held = value;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
}
