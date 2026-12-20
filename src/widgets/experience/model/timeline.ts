import { clamp, prefersReducedMotion } from "@shared/lib";

const MIN_WIDTH = 960;
const MIN_HEIGHT = 680;

export function initTimeline(pin: HTMLElement): void {
  const stage = pin.querySelector<HTMLElement>("[data-stage]");
  const track = pin.querySelector<HTMLElement>("[data-timeline]");
  if (!stage || !track) return;
  const reduced = prefersReducedMotion();
  let horizontal = false;
  let distance = 0;

  const layout = () => {
    pin.classList.remove("is-h");
    pin.style.removeProperty("height");
    track.style.removeProperty("transform");
    track.style.removeProperty("--track");
    horizontal = false;
    if (innerWidth >= MIN_WIDTH && innerHeight >= MIN_HEIGHT) {
      pin.classList.add("is-h");
      distance = Math.max(0, track.scrollWidth - track.clientWidth);
      if (distance > 0 && stage.scrollHeight <= innerHeight) {
        horizontal = true;
        pin.style.height = `${Math.round(innerHeight + distance)}px`;
        track.style.setProperty("--track", `${track.scrollWidth}px`);
      } else {
        pin.classList.remove("is-h");
      }
    }
    update();
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    if (horizontal) {
      const top = pin.getBoundingClientRect().top;
      const progress = clamp(-top / Math.max(distance, 1), 0, 1);
      track.style.transform = `translate3d(${(-progress * distance).toFixed(1)}px, 0, 0)`;
      track.style.setProperty("--fill", progress.toFixed(4));
      return;
    }
    if (reduced) return;
    const box = track.getBoundingClientRect();
    track.style.setProperty("--fill", clamp((innerHeight * 0.6 - box.top) / box.height, 0, 1).toFixed(4));
  };

  addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  let resizeTimer = 0;
  addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(layout, 120);
    },
    { passive: true },
  );
  document.fonts?.ready.then(layout);
  layout();
}
