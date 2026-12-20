const MIN_MS = 1200;
const MAX_MS = 3500;
const HANDOFF_MS = 420;
const REMOVE_MS = 1000;
const SEEN_KEY = "nollet-intro";

const loaded = (img: HTMLImageElement) =>
  img.complete
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
      });

export function runPreloader(): Promise<void> {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>("[data-preloader]");
  if (!el || !root.classList.contains("is-preloading")) {
    root.classList.remove("is-preloading");
    el?.remove();
    return Promise.resolve();
  }
  const count = el.querySelector<HTMLElement>("[data-preloader-count]");
  const tasks: Promise<unknown>[] = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => addEventListener("load", resolve, { once: true })),
    ...[...document.images].filter((img) => img.loading !== "lazy").map(loaded),
  ];
  let settled = 0;
  for (const task of tasks)
    task.then(
      () => settled++,
      () => settled++,
    );

  return new Promise((resolve) => {
    const start = performance.now();
    let shown = 0;
    let lastText = "";

    const finish = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        root.dataset["intro"] = "seen";
      }
      el.classList.add("is-done");
      window.setTimeout(() => {
        root.classList.remove("is-preloading");
        resolve();
      }, HANDOFF_MS);
      window.setTimeout(() => el.remove(), REMOVE_MS);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const real = settled / tasks.length;
      const pace = Math.min(elapsed / MIN_MS, 1);
      const target = elapsed > MAX_MS ? 1 : Math.min(real, pace);
      shown += (target - shown) * 0.14;
      if (target === 1 && 1 - shown < 0.004) shown = 1;
      el.style.setProperty("--p", shown.toFixed(4));
      const text = String(Math.round(shown * 100));
      if (count && text !== lastText) {
        count.textContent = text;
        lastText = text;
      }
      if (shown >= 1) {
        finish();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
