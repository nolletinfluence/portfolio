import { clamp, onScrollFrame } from "@shared/lib";

const SOLID_AFTER = 8;
const HIDE_AFTER = 0.6;
const COMPACT = "(max-width: 860px)";

interface Section {
  link: HTMLAnchorElement | null;
  tick: HTMLElement | null;
  el: HTMLElement;
  fill: number;
  at: number;
}

export function initHeader(header: HTMLElement): void {
  const compact = matchMedia(COMPACT);
  const sections: Section[] = [...header.querySelectorAll<HTMLElement>("[data-tick]")].flatMap((tick) => {
    const id = tick.dataset["tick"] ?? "";
    const el = document.getElementById(id);
    if (!el) return [];
    return [{ el, tick, link: header.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`), fill: 0, at: 0 }];
  });
  let lastY = scrollY;
  let y = scrollY;
  let max = 0;
  let line = 0;
  let current = -1;

  onScrollFrame({
    read: () => {
      y = scrollY;
      max = document.documentElement.scrollHeight - innerHeight;
      line = header.offsetHeight;
      current = -1;
      sections.forEach((section, i) => {
        const box = section.el.getBoundingClientRect();
        section.fill = clamp((line - box.top) / Math.max(box.height, 1), 0, 1);
        section.at = max > 0 ? clamp((box.top + y - line) / max, 0, 1) : 0;
        if (section.fill > 0 && section.fill < 1) current = i;
      });
    },
    write: () => {
      const progress = max > 0 ? y / max : 0;
      header.style.setProperty("--progress", progress.toFixed(4));
      header.classList.toggle("is-solid", y > SOLID_AFTER);
      header.classList.toggle("is-hidden", compact.matches && y > lastY && y > innerHeight * HIDE_AFTER);
      lastY = y;
      sections.forEach((section, i) => {
        section.tick?.style.setProperty("--at", section.at.toFixed(4));
        section.tick?.classList.toggle("is-passed", progress >= section.at);
        if (!section.link) return;
        section.link.style.setProperty("--fill", section.fill.toFixed(4));
        if (i === current) section.link.setAttribute("aria-current", "true");
        else section.link.removeAttribute("aria-current");
      });
    },
  });
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
}
