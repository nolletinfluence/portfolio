import { onceReached } from "./motion";

export function initOdometer(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>("[data-odometer]");
  onceReached(items, (el, passed) => el.classList.add(...(passed ? ["is-on", "is-now"] : ["is-on"])), {
    threshold: 0.4,
  });
}
