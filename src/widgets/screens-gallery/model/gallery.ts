import {
  clamp,
  createLoop,
  createTicker,
  observeHold,
  observeVisibility,
  onResize,
  prefersReducedMotion,
} from "@shared/lib";

const DRIFT = 28;
const FRICTION = 0.94;
const MAX_FLING = 2400;
const MIN_VELOCITY = 1;
const FLING_IDLE_MS = 80;

export function initGallery(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-gallery-track]");
  const set = root.querySelector<HTMLElement>("[data-gallery-set]");
  if (!track || !set) return;
  const drift = prefersReducedMotion() ? 0 : DRIFT;
  const loop = createLoop(track, set, () => root.clientWidth);

  let x = 0;
  let velocity = 0;
  let dragging = false;
  let visible = false;
  let held = false;
  let lastX = 0;
  let lastT = 0;

  const ticker = createTicker((dt) => {
    if (!dragging) {
      if (Math.abs(velocity) > MIN_VELOCITY) {
        x += velocity * dt;
        velocity *= FRICTION;
      } else {
        velocity = 0;
        if (!held) x -= drift * dt;
      }
    }
    x = loop.wrap(x);
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    return visible && (dragging || velocity !== 0 || (drift > 0 && !held));
  });

  root.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragging = true;
    velocity = 0;
    lastX = event.clientX;
    lastT = performance.now();
    root.setPointerCapture(event.pointerId);
    root.classList.add("is-drag");
    ticker.start();
  });
  root.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = event.clientX - lastX;
    x += dx;
    velocity = clamp((dx / Math.max(now - lastT, 1)) * 1000, -MAX_FLING, MAX_FLING);
    lastX = event.clientX;
    lastT = now;
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    root.classList.remove("is-drag");
    if (performance.now() - lastT > FLING_IDLE_MS) velocity = 0;
    ticker.start();
  };
  root.addEventListener("pointerup", release);
  root.addEventListener("pointercancel", release);

  observeVisibility(root, (value) => {
    visible = value;
    if (visible) ticker.start();
  });
  observeHold(root, (value) => {
    held = value;
    ticker.start();
  });

  loop.measure();
  onResize(loop.measure);
  document.fonts?.ready.then(loop.measure);
  for (const img of set.querySelectorAll("img")) img.addEventListener("load", loop.measure, { once: true });
}
