import { prefersReducedMotion } from "@shared/lib";

const AUTO = 28;
const FRICTION = 0.94;
const DRAG_THRESHOLD = 4;
const MAX_FLING = 2400;

export function initGallery(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-gallery-track]");
  const set = root.querySelector<HTMLElement>("[data-gallery-set]");
  if (!track || !set) return;
  const auto = prefersReducedMotion() ? 0 : AUTO;

  let width = 0;
  let x = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastT = 0;
  let startX = 0;
  let moved = false;
  let visible = false;
  let raf = 0;

  const measure = () => {
    width = set.getBoundingClientRect().width;
    const need = Math.ceil(root.clientWidth / Math.max(width, 1)) + 1;
    for (let i = track.children.length; i < need + 1; i++) track.append(set.cloneNode(true));
  };

  const wrap = (value: number) => (width ? ((value % width) - width) % width : value);

  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!dragging) {
      if (Math.abs(velocity) > 1) {
        x += velocity * dt;
        velocity *= FRICTION;
      } else {
        velocity = 0;
        x -= auto * dt;
      }
    }
    x = wrap(x);
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    raf = visible && (auto || dragging || velocity) ? requestAnimationFrame(tick) : 0;
  };
  const start = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  root.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragging = true;
    moved = false;
    velocity = 0;
    startX = lastX = event.clientX;
    lastT = performance.now();
    root.setPointerCapture(event.pointerId);
    root.classList.add("is-drag");
    start();
  });
  root.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = event.clientX - lastX;
    if (Math.abs(event.clientX - startX) > DRAG_THRESHOLD) moved = true;
    x += dx;
    velocity = Math.max(-MAX_FLING, Math.min(MAX_FLING, (dx / Math.max(now - lastT, 1)) * 1000));
    lastX = event.clientX;
    lastT = now;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    root.classList.remove("is-drag");
    if (performance.now() - lastT > 80) velocity = 0;
    start();
  };
  root.addEventListener("pointerup", release);
  root.addEventListener("pointercancel", release);
  root.addEventListener(
    "click",
    (event) => {
      if (moved) event.preventDefault();
    },
    true,
  );

  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible) start();
  }).observe(root);

  measure();
  addEventListener("resize", measure, { passive: true });
  document.fonts?.ready.then(measure);
  for (const img of set.querySelectorAll("img")) img.addEventListener("load", measure, { once: true });
}
