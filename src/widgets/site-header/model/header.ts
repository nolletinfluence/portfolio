import { clamp, onScrollFrame } from "@shared/lib";

const SOLID_AFTER = 8;
const HIDE_AFTER = 0.6;
const COMPACT = "(max-width: 860px)";

interface Section {
  link: HTMLAnchorElement;
  el: HTMLElement;
  fill: number;
}

export function initHeader(header: HTMLElement): void {
  const compact = matchMedia(COMPACT);
  const sections: Section[] = [...header.querySelectorAll<HTMLAnchorElement>(".links a[href^='#']")].flatMap((link) => {
    const el = document.getElementById(link.hash.slice(1));
    return el ? [{ link, el, fill: 0 }] : [];
  });
  let lastY = scrollY;
  let y = scrollY;
  let max = 0;
  let current = -1;

  onScrollFrame({
    read: () => {
      y = scrollY;
      max = document.documentElement.scrollHeight - innerHeight;
      const line = header.offsetHeight;
      current = -1;
      sections.forEach((section, i) => {
        const box = section.el.getBoundingClientRect();
        section.fill = clamp((line - box.top) / Math.max(box.height, 1), 0, 1);
        if (section.fill > 0 && section.fill < 1) current = i;
      });
    },
    write: () => {
      header.style.setProperty("--progress", (max > 0 ? y / max : 0).toFixed(4));
      header.classList.toggle("is-solid", y > SOLID_AFTER);
      header.classList.toggle("is-hidden", compact.matches && y > lastY && y > innerHeight * HIDE_AFTER);
      lastY = y;
      sections.forEach((section, i) => {
        const on = i === current;
        section.link.style.setProperty("--fill", on ? section.fill.toFixed(4) : "0");
        if (on) section.link.setAttribute("aria-current", "true");
        else section.link.removeAttribute("aria-current");
      });
    },
  });
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
}
