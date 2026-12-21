import { prefersReducedMotion } from "@shared/lib";

const POSTER_TIME_S = 174 / 30;

interface NetworkInformation {
  readonly saveData?: boolean;
}

export function initScene(box: HTMLElement): void {
  const video = box.querySelector("video");
  if (!video || prefersReducedMotion()) return;
  const { connection } = navigator as Navigator & { connection?: NetworkInformation };
  if (connection?.saveData) return;

  video.addEventListener(
    "loadedmetadata",
    () => {
      video.currentTime = POSTER_TIME_S;
    },
    { once: true },
  );
  video.addEventListener("playing", () => box.setAttribute("data-playing", ""), { once: true });
  new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) video.play().catch(() => video.pause());
    else video.pause();
  }).observe(box);
}
