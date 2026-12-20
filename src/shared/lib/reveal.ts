import { onceReached, prefersReducedMotion } from "./motion";

const MARGIN = "0px 0px -6% 0px";

export function initReveal(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
  if (prefersReducedMotion()) {
    for (const el of items) el.classList.add("is-in");
    return;
  }
  onceReached(items, (el, passed) => el.classList.add(...(passed ? ["is-in", "is-now"] : ["is-in"])), {
    rootMargin: MARGIN,
  });
}
