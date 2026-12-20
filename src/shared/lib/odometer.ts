import { onceInView } from "./motion";

export function initOdometer(root: ParentNode = document): void {
  const items = root.querySelectorAll<HTMLElement>("[data-odometer]");
  onceInView(items, (el) => el.classList.add("is-on"), 0.4);
}
