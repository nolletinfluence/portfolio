import { prefersReducedMotion } from "./motion";

const MARGIN = "0px 0px -6% 0px";

export function initReveal(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
  if (prefersReducedMotion()) {
    for (const el of items) el.classList.add("is-in");
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add("is-in");
      }
    },
    { rootMargin: MARGIN },
  );
  for (const el of items) observer.observe(el);
}
