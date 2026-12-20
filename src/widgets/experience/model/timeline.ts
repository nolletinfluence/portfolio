import { clamp, onResize, onScrollFrame, prefersReducedMotion } from "@shared/lib";

const MIN_WIDTH = 960;
const MIN_HEIGHT = 680;
const FILL_LINE = 0.6;

export function initTimeline(pin: HTMLElement): void {
  const stage = pin.querySelector<HTMLElement>("[data-stage]");
  const track = pin.querySelector<HTMLElement>("[data-timeline]");
  if (!stage || !track) return;
  const reduced = prefersReducedMotion();
  let horizontal = false;
  let distance = 0;
  let fill = 0;
  let shift = 0;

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
    refresh();
  };

  const read = () => {
    if (horizontal) {
      fill = clamp(-pin.getBoundingClientRect().top / Math.max(distance, 1), 0, 1);
      shift = -fill * distance;
      return;
    }
    if (reduced) return;
    const box = track.getBoundingClientRect();
    fill = clamp((innerHeight * FILL_LINE - box.top) / box.height, 0, 1);
  };

  const write = () => {
    if (horizontal) track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
    else if (reduced) return;
    track.style.setProperty("--fill", fill.toFixed(4));
  };

  const refresh = onScrollFrame({ read, write });
  onResize(layout);
  document.fonts?.ready.then(layout);
  layout();
}
