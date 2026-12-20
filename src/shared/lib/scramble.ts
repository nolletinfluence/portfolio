import { onceInView, prefersReducedMotion } from "./motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-=+";
const DURATION = 640;

function scramble(el: HTMLElement): void {
  const target = el.dataset["text"] ?? el.textContent ?? "";
  el.dataset["text"] = target;
  const start = performance.now();
  const frame = (now: number) => {
    const progress = Math.min(1, (now - start) / DURATION);
    const settled = Math.floor(progress * target.length);
    let out = target.slice(0, settled);
    for (let i = settled; i < target.length; i++) {
      const char = target[i] ?? "";
      out += char.trim() ? (GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? char) : char;
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function initScramble(root: ParentNode = document): void {
  if (prefersReducedMotion()) return;
  const items = root.querySelectorAll<HTMLElement>("[data-scramble]");
  onceInView(items, (el) => scramble(el as HTMLElement), 0.6);
}
