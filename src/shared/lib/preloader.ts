import { createTicker } from "./loop";

export const INTRO_KEY = "nollet-intro";
export const BOOT_TIMEOUT_MS = 4000;

const MIN_MS = 1200;
const MAX_MS = 3500;
const HANDOFF_MS = 420;
const REMOVE_MS = 1000;
const EASE = 0.14;
const SNAP = 0.004;

let resolveIntro: () => void = () => undefined;
const intro = new Promise<void>((resolve) => {
  resolveIntro = resolve;
});

export function whenIntroDone(): Promise<void> {
  return intro;
}

const settles = (img: HTMLImageElement) =>
  img.complete
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
      });

const remember = () => {
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
    return true;
  } catch {
    return false;
  }
};

export function initPreloader(): Promise<void> {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>("[data-preloader]");
  if (!el || !root.classList.contains("is-preloading")) {
    root.classList.remove("is-preloading");
    el?.remove();
    resolveIntro();
    return intro;
  }
  const count = el.querySelector<HTMLElement>("[data-preloader-count]");
  const tasks: Promise<unknown>[] = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => addEventListener("load", resolve, { once: true })),
    ...[...document.images].filter((img) => img.loading !== "lazy").map(settles),
  ];
  let settled = 0;
  for (const task of tasks) task.finally(() => settled++).catch(() => undefined);

  const start = performance.now();
  let shown = 0;
  let label = "";

  const finish = () => {
    remember();
    el.classList.add("is-done");
    window.setTimeout(() => {
      root.classList.remove("is-preloading");
      resolveIntro();
    }, HANDOFF_MS);
    window.setTimeout(() => el.remove(), REMOVE_MS);
  };

  createTicker(() => {
    const elapsed = performance.now() - start;
    const pace = Math.min(elapsed / MIN_MS, 1);
    const target = elapsed > MAX_MS ? 1 : Math.min(settled / tasks.length, pace);
    shown += (target - shown) * EASE;
    if (target === 1 && 1 - shown < SNAP) shown = 1;
    el.style.setProperty("--p", shown.toFixed(4));
    const next = String(Math.round(shown * 100));
    if (count && next !== label) {
      count.textContent = next;
      label = next;
    }
    if (shown < 1) return true;
    finish();
    return false;
  }).start();

  return intro;
}
