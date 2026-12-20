import { onScrollFrame } from "@shared/lib";

const SOLID_AFTER = 8;
const HIDE_AFTER = 0.6;

export function initHeader(header: HTMLElement): void {
  let lastY = scrollY;
  let y = scrollY;
  let max = 0;

  onScrollFrame({
    read: () => {
      y = scrollY;
      max = document.documentElement.scrollHeight - innerHeight;
    },
    write: () => {
      header.style.setProperty("--progress", String(max > 0 ? y / max : 0));
      header.classList.toggle("is-solid", y > SOLID_AFTER);
      header.classList.toggle("is-hidden", y > lastY && y > innerHeight * HIDE_AFTER);
      lastY = y;
    },
  });
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
}
