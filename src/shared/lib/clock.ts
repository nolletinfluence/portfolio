import { SITE } from "../config/site";

export function initClocks(root: ParentNode = document): void {
  const clocks = [...root.querySelectorAll<HTMLTimeElement>("[data-clock]")];
  if (!clocks.length) return;
  const format = new Intl.DateTimeFormat("ru-RU", { timeZone: SITE.timeZone, hour: "2-digit", minute: "2-digit" });
  const tick = () => {
    const now = new Date();
    const text = format.format(now);
    for (const el of clocks) {
      el.textContent = text;
      el.dateTime = now.toISOString();
    }
  };
  tick();
  setInterval(tick, 15_000);
}
