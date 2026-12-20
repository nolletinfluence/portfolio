import { hasFinePointer, prefersReducedMotion } from "./motion";

const FOLLOW = 0.18;
const INTERACTIVE = "[data-cursor], a, button, [role='button']";

export function initCursor(): void {
  if (prefersReducedMotion() || !hasFinePointer()) return;

  const root = document.createElement("div");
  root.className = "cursor";
  root.setAttribute("aria-hidden", "true");
  const ring = document.createElement("span");
  ring.className = "cursor-ring";
  const label = document.createElement("span");
  label.className = "cursor-label";
  root.append(ring, label);
  document.body.append(root);

  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;
  let shown = false;
  let raf = 0;

  const loop = () => {
    x += (tx - x) * FOLLOW;
    y += (ty - y) * FOLLOW;
    root.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(loop) : 0;
  };

  const setMode = (target: EventTarget | null) => {
    const el = target instanceof Element ? target : null;
    const hit = el?.closest<HTMLElement | SVGElement>(INTERACTIVE) ?? null;
    const text = hit?.dataset["cursor"] ?? "";
    const mode = el?.closest("[data-magnetic]") ? "hide" : text ? "label" : hit ? "link" : "";
    if (root.dataset["mode"] !== mode) root.dataset["mode"] = mode;
    if (text && label.textContent !== text) label.textContent = text;
  };

  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      tx = event.clientX;
      ty = event.clientY;
      if (!shown) {
        shown = true;
        x = tx;
        y = ty;
        root.classList.add("is-on");
      }
      if (!raf) raf = requestAnimationFrame(loop);
    },
    { passive: true },
  );
  addEventListener("pointerover", (event) => setMode(event.target), { passive: true });
  addEventListener("pointerdown", () => root.classList.add("is-down"), { passive: true });
  addEventListener("pointerup", () => root.classList.remove("is-down"), { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    shown = false;
    root.classList.remove("is-on");
  });
  addEventListener("blur", () => {
    shown = false;
    root.classList.remove("is-on");
  });
}
