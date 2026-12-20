import { clamp, hasFinePointer, prefersReducedMotion } from "./motion";

const RADIUS = 36;
const PULL = 0.28;
const LIMIT = 9;
const LABEL = 0.6;
const FOLLOW = 0.18;

interface Magnet {
  readonly el: HTMLElement;
  readonly label: HTMLElement | null;
  x: number;
  y: number;
  tx: number;
  ty: number;
}

export function initMagnetic(root: ParentNode = document): void {
  if (prefersReducedMotion() || !hasFinePointer()) return;
  const magnets: Magnet[] = [...root.querySelectorAll<HTMLElement>("[data-magnetic]")].map((el) => ({
    el,
    label: el.querySelector<HTMLElement>("[data-magnetic-label]"),
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
  }));
  if (!magnets.length) return;
  let frame = 0;

  const tick = () => {
    let moving = false;
    for (const m of magnets) {
      m.x += (m.tx - m.x) * FOLLOW;
      m.y += (m.ty - m.y) * FOLLOW;
      if (Math.abs(m.tx - m.x) < 0.05 && Math.abs(m.ty - m.y) < 0.05) {
        m.x = m.tx;
        m.y = m.ty;
      } else {
        moving = true;
      }
      m.el.style.translate = m.x || m.y ? `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px` : "";
      if (m.label)
        m.label.style.translate = m.x || m.y ? `${(m.x * LABEL).toFixed(2)}px ${(m.y * LABEL).toFixed(2)}px` : "";
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      let target: Magnet | null = null;
      let best = RADIUS;
      for (const m of magnets) {
        m.tx = 0;
        m.ty = 0;
        const box = m.el.getBoundingClientRect();
        const gap = Math.hypot(
          Math.max(box.left - event.clientX, 0, event.clientX - box.right),
          Math.max(box.top - event.clientY, 0, event.clientY - box.bottom),
        );
        if (gap <= best) {
          best = gap;
          target = m;
        }
      }
      if (target) {
        const box = target.el.getBoundingClientRect();
        target.tx = clamp((event.clientX - box.left - box.width / 2) * PULL, -LIMIT, LIMIT);
        target.ty = clamp((event.clientY - box.top - box.height / 2) * PULL, -LIMIT, LIMIT);
      }
      wake();
    },
    { passive: true },
  );

  document.documentElement.addEventListener("pointerleave", () => {
    for (const m of magnets) {
      m.tx = 0;
      m.ty = 0;
    }
    wake();
  });
}
