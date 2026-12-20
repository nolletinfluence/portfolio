import { hasFinePointer, prefersReducedMotion } from "./motion";

const PULL = 0.22;
const LIMIT = 8;

export function initMagnetic(root: ParentNode = document): void {
  if (prefersReducedMotion() || !hasFinePointer()) return;
  for (const el of root.querySelectorAll<HTMLElement>("[data-magnetic]")) {
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const x = Math.max(-LIMIT, Math.min(LIMIT, (event.clientX - box.left - box.width / 2) * PULL));
      const y = Math.max(-LIMIT, Math.min(LIMIT, (event.clientY - box.top - box.height / 2) * PULL));
      el.style.translate = `${x}px ${y}px`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.translate = "";
    });
  }
}
