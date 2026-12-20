import { prefersReducedMotion } from "@shared/lib";

const LIFETIME_MS = 900;
const DOTS = 10;
const RAYS = 6;

export function burst(host: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const rx = host.offsetWidth / 2;
  const ry = host.offsetHeight / 2;
  const layer = document.createElement("span");
  layer.className = "burst";
  layer.setAttribute("aria-hidden", "true");
  const add = (count: number, ray: boolean, offset: number) => {
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("i");
      if (ray) piece.className = "ray";
      const angle = (((360 / count) * i + offset + (Math.random() * 14 - 7)) * Math.PI) / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const edge = ray ? 1.08 : 0.96;
      const reach = (ray ? 18 : 26) + Math.random() * 14;
      const x0 = cos * rx * edge;
      const y0 = sin * ry * edge;
      piece.style.setProperty("--a", `${angle}rad`);
      piece.style.setProperty("--x0", `${x0.toFixed(1)}px`);
      piece.style.setProperty("--y0", `${y0.toFixed(1)}px`);
      piece.style.setProperty("--xm", `${(x0 + cos * reach * 0.86).toFixed(1)}px`);
      piece.style.setProperty("--ym", `${(y0 + sin * reach * 0.86).toFixed(1)}px`);
      piece.style.setProperty("--x1", `${(x0 + cos * reach).toFixed(1)}px`);
      piece.style.setProperty("--y1", `${(y0 + sin * reach).toFixed(1)}px`);
      layer.append(piece);
    }
  };
  add(DOTS, false, 0);
  add(RAYS, true, 30);
  host.append(layer);
  window.setTimeout(() => layer.remove(), LIFETIME_MS);
}
