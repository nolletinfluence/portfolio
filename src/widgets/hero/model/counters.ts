import { easeOutCubic, prefersReducedMotion } from "@shared/lib";

const DURATION = 1600;

export function runCounters(root: ParentNode, delay = 700): void {
  const items = [...root.querySelectorAll<HTMLElement>("[data-count]")];
  if (!items.length || prefersReducedMotion()) return;
  const targets = items.map((el) => ({
    el,
    value: Number(el.dataset["count"]),
    suffix: el.dataset["suffix"] ?? "",
    format: new Intl.NumberFormat(el.closest("[lang]")?.getAttribute("lang") === "en" ? "en-US" : "ru-RU"),
    final: el.textContent ?? "",
  }));
  for (const t of targets) t.el.textContent = `0${t.suffix}`;
  let start = 0;
  const frame = (now: number) => {
    if (!start) start = now + delay;
    const progress = Math.min(1, Math.max(0, (now - start) / DURATION));
    const eased = easeOutCubic(progress);
    for (const t of targets) {
      t.el.textContent = progress >= 1 ? t.final : `${t.format.format(Math.round(t.value * eased))}${t.suffix}`;
    }
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
