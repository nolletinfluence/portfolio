import { prefersReducedMotion } from "./motion";

const LIMIT = 48;

interface Layer {
  el: HTMLElement;
  speed: number;
  top: boolean;
  fade: boolean;
  active: boolean;
}

export function initParallax(root: ParentNode = document): void {
  if (prefersReducedMotion()) return;
  const layers: Layer[] = [...root.querySelectorAll<HTMLElement>("[data-parallax]")].map((el) => ({
    el,
    speed: Number(el.dataset["parallax"]) || 0,
    top: el.dataset["parallaxFrom"] === "top",
    fade: el.hasAttribute("data-parallax-fade"),
    active: false,
  }));
  if (!layers.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const layer = layers.find((l) => l.el === entry.target);
        if (layer) layer.active = entry.isIntersecting;
      }
      schedule();
    },
    { rootMargin: "20% 0px" },
  );
  for (const layer of layers) io.observe(layer.el);

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    for (const layer of layers) {
      if (!layer.active) continue;
      if (layer.top) {
        const y = scrollY * layer.speed;
        layer.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        if (layer.fade) layer.el.style.opacity = Math.max(0, 1 - scrollY / (vh * 0.6)).toFixed(3);
        continue;
      }
      const box = layer.el.parentElement?.getBoundingClientRect() ?? layer.el.getBoundingClientRect();
      const offset = (box.top + box.height / 2 - vh / 2) * layer.speed;
      const y = Math.max(-LIMIT, Math.min(LIMIT, offset));
      layer.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  };
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  schedule();
}
