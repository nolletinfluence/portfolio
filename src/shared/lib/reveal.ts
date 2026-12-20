import { onceInView, prefersReducedMotion } from "./motion";

export function initReveal(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
  if (prefersReducedMotion()) {
    for (const el of items) el.classList.add("is-in");
    return;
  }
  onceInView(items, (el) => el.classList.add("is-in"), 0.12);
}
