import { createTicker } from "./loop";
import { clamp, hasFinePointer, prefersReducedMotion } from "./motion";

const FOLLOW = 0.18;
const SIZE = 36;
const PAD_X = 12;
const PAD_Y = 8;
const RADIUS = 10;
const PULL = 0.12;
const NUDGE = 0.2;
const NUDGE_LIMIT = 4;
const MAX_WIDTH = 320;
const MAX_HEIGHT = 72;
const RELEASE = 12;
const SETTLED = 0.1;
const INTERACTIVE = "[data-cursor], a, button, [role='button']";

type Target = HTMLElement | SVGElement;

const sticky = (el: Target) => {
  if (el.closest("[data-magnetic]") || el.dataset["cursor"] !== undefined) return false;
  const rects = el.getClientRects();
  const box = rects[0];
  return rects.length === 1 && !!box && box.width <= MAX_WIDTH && box.height <= MAX_HEIGHT;
};

const nudgeable = (el: Target): el is HTMLElement =>
  el instanceof HTMLElement && getComputedStyle(el).display !== "inline";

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

  const now = { x: 0, y: 0, w: SIZE, h: SIZE, r: SIZE / 2 };
  const goal = { ...now };
  let px = 0;
  let py = 0;
  let shown = false;
  let stuck: Target | null = null;

  const setMode = (mode: string) => {
    if (root.dataset["mode"] !== mode) root.dataset["mode"] = mode;
  };

  const release = () => {
    if (stuck && nudgeable(stuck)) stuck.style.removeProperty("translate");
    stuck = null;
  };

  const pick = (target: EventTarget | null) => {
    const el = target instanceof Element ? target : null;
    const hit = el?.closest<Target>(INTERACTIVE) ?? null;
    if (hit === stuck && hit) return;
    release();
    const text = hit?.dataset["cursor"] ?? "";
    if (text && label.textContent !== text) label.textContent = text;
    if (el?.closest("[data-magnetic]")) setMode("hide");
    else if (text) setMode("label");
    else if (hit && sticky(hit)) {
      stuck = hit;
      setMode("stick");
    } else setMode(hit ? "link" : "");
  };

  const aim = () => {
    if (stuck) {
      const box = stuck.getBoundingClientRect();
      const outside =
        px < box.left - RELEASE || px > box.right + RELEASE || py < box.top - RELEASE || py > box.bottom + RELEASE;
      if (outside || !stuck.isConnected) pick(document.elementFromPoint(px, py));
    }
    if (!stuck) {
      Object.assign(goal, { x: px, y: py, w: SIZE, h: SIZE, r: SIZE / 2 });
      return;
    }
    const box = stuck.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    Object.assign(goal, {
      x: cx + (px - cx) * PULL,
      y: cy + (py - cy) * PULL,
      w: box.width + PAD_X * 2,
      h: box.height + PAD_Y * 2,
      r: RADIUS,
    });
    if (nudgeable(stuck)) {
      const nx = clamp((px - cx) * NUDGE, -NUDGE_LIMIT, NUDGE_LIMIT);
      const ny = clamp((py - cy) * NUDGE, -NUDGE_LIMIT, NUDGE_LIMIT);
      stuck.style.translate = `${nx.toFixed(2)}px ${ny.toFixed(2)}px`;
    }
  };

  const ticker = createTicker((dt) => {
    aim();
    const k = 1 - Math.pow(1 - FOLLOW, dt * 60);
    let gap = 0;
    for (const key of ["x", "y", "w", "h", "r"] as const) {
      now[key] += (goal[key] - now[key]) * k;
      gap += Math.abs(goal[key] - now[key]);
    }
    root.style.translate = `${now.x.toFixed(2)}px ${now.y.toFixed(2)}px`;
    ring.style.width = `${now.w.toFixed(2)}px`;
    ring.style.height = `${now.h.toFixed(2)}px`;
    ring.style.borderRadius = `${now.r.toFixed(2)}px`;
    return !!stuck || gap > SETTLED;
  });

  const hide = () => {
    shown = false;
    release();
    root.classList.remove("is-on");
  };

  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      px = event.clientX;
      py = event.clientY;
      if (!shown) {
        shown = true;
        Object.assign(now, { x: px, y: py });
        root.classList.add("is-on");
      }
      ticker.start();
    },
    { passive: true },
  );
  addEventListener("pointerover", (event) => {
    if (event.pointerType === "mouse") pick(event.target);
  });
  addEventListener("scroll", () => stuck && ticker.start(), { passive: true });
  addEventListener("pointerdown", () => root.classList.add("is-down"), { passive: true });
  addEventListener("pointerup", () => root.classList.remove("is-down"), { passive: true });
  document.documentElement.addEventListener("pointerleave", hide);
  addEventListener("blur", hide);
}
