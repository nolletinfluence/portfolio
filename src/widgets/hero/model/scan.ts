import { prefersReducedMotion } from "@shared/lib";
import { SCAN_BOXES, SCAN_SIZE, type ScanBox } from "./scan-data";

const CYCLE_MS = 9800;
const SCAN_MS = 2400;
const HOLD_MS = 8000;
const FADE_MS = 600;
const BOX_IN_MS = 450;
const MICRO_DELAY_MS = 400;
const BLOCK = 9;
const STRIPE = 3;
const POINTER_RADIUS = 140;
const LABELLED_PARTS = new Set(["eye.r", "lips"]);
const NARROW = "(max-width: 820px)";

type Rect = readonly [number, number, number, number];

interface Box {
  readonly label: string;
  readonly kind: ScanBox["kind"] | "micro";
  readonly conf: number;
  readonly box: Rect;
}

interface Particle {
  readonly hx: number;
  readonly hy: number;
  readonly color: string;
  readonly life: number;
  readonly phase: number;
  readonly reach: number;
  readonly width: number;
  jx: number;
  jy: number;
  vx: number;
  vy: number;
}

interface View {
  x: number;
  y: number;
  s: number;
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function smooth(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function prepare(img: HTMLImageElement, text: string) {
  const n = SCAN_SIZE;
  const base = document.createElement("canvas");
  base.width = base.height = n;
  const bc = base.getContext("2d", { willReadFrequently: true });
  if (!bc) return null;
  bc.drawImage(img, 0, 0, n, n);
  const pixels = bc.getImageData(0, 0, n, n);
  const d = pixels.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.2126 * (d[i] ?? 0) + 0.7152 * (d[i + 1] ?? 0) + 0.0722 * (d[i + 2] ?? 0);
    const v = Math.min(255, Math.max(0, (lum - 128) * 1.38 + 138));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  bc.putImageData(pixels, 0, 0);
  const alpha = (x: number, y: number) => d[(y * n + x) * 4 + 3] ?? 0;
  const lumAt = (x: number, y: number) => Math.round(d[(y * n + x) * 4] ?? 0);

  bc.globalCompositeOperation = "source-atop";
  const vignette = bc.createRadialGradient(n * 0.5, n * 0.4, n * 0.16, n * 0.5, n * 0.45, n * 0.62);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.55)");
  bc.fillStyle = vignette;
  bc.fillRect(0, 0, n, n);
  bc.globalCompositeOperation = "source-over";

  const rand = seeded(7);
  const particles: Particle[] = [];
  const half = BLOCK >> 1;
  for (let y = 0; y < n; y += BLOCK) {
    for (let x = 0; x < n; x += BLOCK) {
      if (alpha(x + half, y + half) < 140) continue;
      const p = smooth(0.52, 0.8, x / n) * (0.55 + 0.45 * Math.sin(y * 0.021 + x * 0.004)) + (rand() - 0.5) * 0.35;
      if (p < 0.38) continue;
      bc.clearRect(x, y, BLOCK, BLOCK);
      const l = lumAt(x + half, y + half);
      particles.push({
        hx: x,
        hy: y,
        color: rand() < 0.1 ? text : `rgb(${l},${l},${l})`,
        life: 2200 + rand() * 4200,
        phase: rand(),
        reach: 30 + rand() * 240 * p,
        width: rand() < 0.12 ? 3 + Math.floor(rand() * 4) : 1,
        jx: 0,
        jy: 0,
        vx: 0,
        vy: 0,
      });
    }
  }

  bc.globalCompositeOperation = "destination-out";
  bc.fillStyle = "rgba(0,0,0,0.42)";
  for (let x = 0; x < n; x += STRIPE) bc.fillRect(x, 0, 1, n);
  bc.globalCompositeOperation = "source-over";

  return { base, particles, solid: (x: number, y: number) => alpha(Math.floor(x), Math.floor(y)) >= 200 };
}

export function initScan(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>("[data-scan]");
  const canvas = stage?.querySelector("canvas");
  const img = stage?.querySelector("img");
  const ctx = canvas?.getContext("2d");
  const copy = root.querySelector<HTMLElement>("[data-copy]");
  const mark = root.querySelector<HTMLElement>("[data-wordmark]");
  if (!stage || !canvas || !img || !ctx) return;

  const tokens = getComputedStyle(document.documentElement);
  const text = tokens.getPropertyValue("--text").trim();
  const accent = tokens.getPropertyValue("--accent").trim();
  const bg = tokens.getPropertyValue("--bg").trim();
  const font = `500 11px ${tokens.getPropertyValue("--mono").trim()}`;
  const reduced = prefersReducedMotion();
  const narrow = matchMedia(NARROW);

  let scene: ReturnType<typeof prepare> = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let view: View = { x: 0, y: 0, s: 1 };
  let copyRight = -Infinity;
  let statsX = 0;
  let statsY = 0;
  let micro: Box[] = [];
  let cycle = -1;
  let pointer: { x: number; y: number } | null = null;
  let visible = false;
  let raf = 0;
  const t0 = performance.now();

  const toScreen = (b: Box) => {
    const n = SCAN_SIZE * view.s;
    const y = view.y + b.box[1] * n;
    const h = b.kind === "body" ? Math.min(b.box[3] * n, height - 12 - y) : b.box[3] * n;
    return { x: view.x + b.box[0] * n, y, w: b.box[2] * n, h };
  };

  const makeMicro = (seed: number): Box[] => {
    if (!scene) return [];
    const rand = seeded(seed * 977 + 3);
    const n = SCAN_SIZE;
    const out: Box[] = [];
    const limit = narrow.matches ? 7 : 12;
    const gx = 96 / (view.s * n);
    const gy = 30 / (view.s * n);
    for (let guard = 0; out.length < limit && guard < 600; guard++) {
      const x = rand() * n;
      const y = rand() * n;
      const w = 18 + rand() * 70;
      const h = 18 + rand() * 70;
      const fx = x / n;
      const fy = y / n;
      if (!scene.solid(x, y) || fx > 0.68) continue;
      if (view.x + (x - w / 2) * view.s < copyRight + 32) continue;
      if (view.y + (y + h / 2) * view.s > height - 40) continue;
      if (fy > 0.24 && fy < 0.62 && fx > 0.3 && fx < 0.72) continue;
      const bx = (x - w / 2) / n;
      const by = (y - h / 2) / n;
      const bw = w / n;
      const bh = h / n;
      const hit = out.some(({ box: o }) => {
        const pad = 8 / n;
        return (
          bx < o[0] + Math.max(o[2], gx) + pad &&
          o[0] < bx + Math.max(bw, gx) + pad &&
          by < o[1] + o[3] + gy &&
          o[1] < by + bh + gy
        );
      });
      if (hit) continue;
      const id = (0x1a0 + Math.floor(rand() * 0xe5f)).toString(16);
      out.push({ label: `seg ${id}`, kind: "micro", conf: 0.55 + rand() * 0.4, box: [bx, by, bw, bh] });
    }
    return out;
  };

  const layout = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const origin = canvas.getBoundingClientRect();
    if (narrow.matches) {
      const size = width * 1.08;
      view = { x: width * 0.52 - size / 2, y: height - size, s: size / SCAN_SIZE };
      copyRight = -Infinity;
      statsX = copy ? copy.getBoundingClientRect().left - origin.left : 20;
      statsY = height - 14;
    } else {
      const size = Math.min(height * 0.98, width * 0.58);
      view = { x: width * 0.55 - size / 2, y: height - size, s: size / SCAN_SIZE };
      copyRight = copy ? copy.getBoundingClientRect().right - origin.left : -Infinity;
      const box = mark?.getBoundingClientRect();
      statsX = box ? box.right - origin.left : width - 48;
      statsY = box ? box.top - origin.top - 14 : 96;
    }
    micro = makeMicro(Math.max(0, cycle));
  };

  const drawBox = (b: Box, k: number, fade: number) => {
    const s = toScreen(b);
    const grow = smooth(0, 1, k);
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const w = s.w * (0.6 + 0.4 * grow);
    const h = s.h * (0.6 + 0.4 * grow);
    const x = cx - w / 2;
    const y = cy - h / 2;
    const main = b.kind === "face";
    const color = main ? accent : text;
    ctx.globalAlpha = Math.min(1, k * 2) * fade * (b.kind === "micro" ? 0.7 : 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w), Math.round(h));
    const c = Math.min(10, w / 4, h / 4);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [px, py, dx, dy] of [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1],
    ] as const) {
      ctx.moveTo(px, py + dy * c);
      ctx.lineTo(px, py);
      ctx.lineTo(px + dx * c, py);
    }
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
    if (b.kind === "part" && !LABELLED_PARTS.has(b.label)) return;
    const chars = Math.floor(smooth(0.15, 0.6, k) * b.label.length);
    const conf = (b.conf * smooth(0.3, 1, k)).toFixed(2);
    const label = b.label.slice(0, chars) + (chars === b.label.length ? ` ${conf}` : "");
    ctx.font = font;
    const tw = ctx.measureText(label).width + 8;
    ctx.fillStyle = main ? accent : bg;
    ctx.fillRect(x, y - 16, tw, 15);
    ctx.fillStyle = main ? bg : color;
    ctx.fillText(label, x + 4, y - 5);
  };

  const draw = (t: number) => {
    if (!scene) return;
    const ct = t % CYCLE_MS;
    const index = Math.floor(t / CYCLE_MS);
    if (index !== cycle) {
      cycle = index;
      micro = makeMicro(cycle);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const size = SCAN_SIZE * view.s;
    const first = t < SCAN_MS;
    const scanY = view.y + smooth(0, 1, ct / SCAN_MS) * size;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, first ? scanY : height);
    ctx.clip();
    ctx.globalAlpha = 1;
    ctx.drawImage(scene.base, view.x, view.y, size, size);
    const block = BLOCK * view.s * 0.88;
    for (const p of scene.particles) {
      const hx = view.x + p.hx * view.s;
      const hy = view.y + p.hy * view.s;
      const k = (t / p.life + p.phase) % 1;
      const dx = Math.pow(k, 1.6) * p.reach * view.s;
      const dy = -k * 18 * view.s * (p.phase - 0.5);
      if (pointer) {
        const ex = hx + dx + p.jx - pointer.x;
        const ey = hy + dy + p.jy - pointer.y;
        const dist = Math.hypot(ex, ey) || 1;
        if (dist < POINTER_RADIUS) {
          const push = (1 - dist / POINTER_RADIUS) * 5;
          p.vx += (ex / dist) * push;
          p.vy += (ey / dist) * push;
        }
      }
      p.vx = (p.vx - p.jx * 0.06) * 0.85;
      p.vy = (p.vy - p.jy * 0.06) * 0.85;
      p.jx += p.vx;
      p.jy += p.vy;
      ctx.globalAlpha = 1 - smooth(0.55, 1, k);
      ctx.fillStyle = p.color;
      ctx.fillRect(hx + dx + p.jx, hy + dy + p.jy, block * p.width, block);
    }
    ctx.restore();

    if (!reduced && ct < SCAN_MS) {
      const band = ctx.createLinearGradient(0, scanY - 56, 0, scanY);
      band.addColorStop(0, "rgba(255,210,63,0)");
      band.addColorStop(1, "rgba(255,210,63,0.16)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = band;
      ctx.fillRect(view.x, scanY - 56, size, 56);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(view.x, scanY, size, 1);
    }

    const fade = 1 - smooth(HOLD_MS, HOLD_MS + FADE_MS, ct);
    const boxes: Box[] = [...SCAN_BOXES, ...micro];
    for (const b of boxes) {
      const s = toScreen(b);
      const appear = ((s.y - view.y) / size) * SCAN_MS + (b.kind === "micro" ? MICRO_DELAY_MS : 0);
      const k = Math.min(1, Math.max(0, (ct - appear) / BOX_IN_MS));
      if (k > 0 && fade > 0) drawBox(b, k, fade);
    }

    const found = boxes.length;
    const shown = Math.min(found, Math.floor(found * smooth(0, SCAN_MS + MICRO_DELAY_MS, ct)));
    ctx.globalAlpha = 0.55;
    ctx.font = font;
    ctx.fillStyle = text;
    ctx.textAlign = narrow.matches ? "left" : "right";
    ctx.fillText(
      `scan ${String(cycle + 1).padStart(2, "0")}  ·  ${SCAN_SIZE}×${SCAN_SIZE}  ·  ${shown} objects`,
      statsX,
      statsY,
    );
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
  };

  const still = () => draw(HOLD_MS - 1 + SCAN_MS);

  const frame = (now: number) => {
    raf = 0;
    if (!visible) return;
    draw(now - t0);
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    scene = prepare(img, text);
    if (!scene) return;
    layout();
    stage.setAttribute("data-live", "");
    if (reduced) {
      still();
      new ResizeObserver(() => {
        layout();
        still();
      }).observe(stage);
      return;
    }
    new ResizeObserver(layout).observe(stage);
    new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(stage);
    root.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    root.addEventListener("pointerleave", () => {
      pointer = null;
    });
  };

  if (img.complete && img.naturalWidth > 0) start();
  else img.addEventListener("load", start, { once: true });
}
