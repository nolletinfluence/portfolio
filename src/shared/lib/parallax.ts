import { clamp, observeVisibility, prefersReducedMotion } from "./motion";
import { onScrollFrame } from "./scroll";

const LIMIT = 48;
const FADE_SPAN = 0.6;
const MARGIN = "20% 0px";

interface Layer {
  el: HTMLElement;
  anchor: HTMLElement;
  speed: number;
  fromTop: boolean;
  fade: boolean;
  active: boolean;
  y: number;
  opacity: number;
}

export function initParallax(root: ParentNode = document): void {
  if (prefersReducedMotion()) return;
  const layers: Layer[] = [...root.querySelectorAll<HTMLElement>("[data-parallax]")].map((el) => ({
    el,
    anchor: el.parentElement ?? el,
    speed: Number(el.dataset["parallax"]) || 0,
    fromTop: el.dataset["parallaxFrom"] === "top",
    fade: el.hasAttribute("data-parallax-fade"),
    active: false,
    y: 0,
    opacity: 1,
  }));
  if (!layers.length) return;

  const read = () => {
    const vh = innerHeight;
    for (const layer of layers) {
      if (!layer.active) continue;
      if (layer.fromTop) {
        layer.y = scrollY * layer.speed;
        layer.opacity = Math.max(0, 1 - scrollY / (vh * FADE_SPAN));
        continue;
      }
      const box = layer.anchor.getBoundingClientRect();
      layer.y = clamp((box.top + box.height / 2 - vh / 2) * layer.speed, -LIMIT, LIMIT);
    }
  };

  const write = () => {
    for (const layer of layers) {
      if (!layer.active) continue;
      layer.el.style.transform = `translate3d(0, ${layer.y.toFixed(1)}px, 0)`;
      if (layer.fade) layer.el.style.opacity = layer.opacity.toFixed(3);
    }
  };

  const refresh = onScrollFrame({ read, write });
  for (const layer of layers) {
    observeVisibility(
      layer.el,
      (visible) => {
        layer.active = visible;
        refresh();
      },
      MARGIN,
    );
  }
}
