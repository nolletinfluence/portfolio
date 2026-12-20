import { clamp, onScrollFrame, prefersReducedMotion } from "@shared/lib";

const FILL_LINE = 0.6;

export function initTimeline(track: HTMLElement): void {
  if (prefersReducedMotion()) return;
  let fill = 0;
  onScrollFrame({
    read: () => {
      const box = track.getBoundingClientRect();
      fill = clamp((innerHeight * FILL_LINE - box.top) / box.height, 0, 1);
    },
    write: () => track.style.setProperty("--fill", fill.toFixed(4)),
  });
}
