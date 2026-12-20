import { layoutWord, prefersReducedMotion, whenIntroDone } from "@shared/lib";

export const MARK_PAD = 0.6;

const INTRO_DELAY_MS = 120;
const COL_STAGGER_MS = 26;
const ROW_STAGGER_MS = 10;
const INTRO_TAIL_MS = 700;

const SPRING = 0.09;
const DAMPING = 0.8;
const FADE_MS = 220;

interface Particle {
  col: number;
  row: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number;
  alpha: number;
}

export function initWordmark(box: HTMLElement, word = "NOLLET"): void {
  const canvas = box.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const reduced = prefersReducedMotion();
  const tokens = getComputedStyle(document.documentElement);
  const accent = tokens.getPropertyValue("--accent").trim();
  const text = tokens.getPropertyValue("--text").trim();
  const layout = layoutWord(word);
  const particles: Particle[] = layout.cells.map((c) => ({
    col: c.col,
    row: c.row,
    hx: 0,
    hy: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    delay: 0,
    alpha: 1,
  }));
  let cell = 0;
  let shadow = reduced ? 1 : 0;
  let pointer: { x: number; y: number } | null = null;
  let raf = 0;
  let started = 0;
  let introDone = reduced;
  const delayFor = (p: { col: number; row: number }) =>
    INTRO_DELAY_MS + p.col * COL_STAGGER_MS + p.row * ROW_STAGGER_MS;
  const introEnd = Math.max(...particles.map(delayFor)) + INTRO_TAIL_MS;

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const size = Math.ceil(cell) + 0.5;
    if (shadow > 0) {
      const offset = cell * 0.3 * shadow;
      ctx.fillStyle = accent;
      for (const p of particles) ctx.fillRect(p.hx + offset, p.hy + offset, size, size);
    }
    ctx.fillStyle = text;
    for (const p of particles) {
      if (p.alpha <= 0) continue;
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(p.x, p.y, size, size);
    }
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = box.clientWidth;
    cell = width / (layout.cols + MARK_PAD);
    const height = cell * (layout.rows + MARK_PAD);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const p of particles) {
      p.hx = p.col * cell;
      p.hy = p.row * cell;
      if (introDone) {
        p.x = p.hx;
        p.y = p.hy;
      }
    }
    draw();
  };

  const step = (now: number) => {
    if (!started) started = now;
    const t = now - started;
    const radius = cell * 3.2;
    let moving = false;
    for (const p of particles) {
      if (!introDone) {
        const local = t - p.delay;
        if (local < 0) {
          p.alpha = 0;
          moving = true;
          continue;
        }
        p.alpha = Math.min(1, local / FADE_MS);
      }
      if (pointer) {
        const dx = p.x + cell / 2 - pointer.x;
        const dy = p.y + cell / 2 - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < radius && d > 0.01) {
          const force = (1 - d / radius) * cell * 0.55;
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }
      }
      p.vx = (p.vx + (p.hx - p.x) * SPRING) * DAMPING;
      p.vy = (p.vy + (p.hy - p.y) * SPRING) * DAMPING;
      p.x += p.vx;
      p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y) > 0.08) moving = true;
    }
    if (!introDone) {
      moving = true;
      if (t > introEnd) {
        introDone = true;
        for (const p of particles) p.alpha = 1;
      }
    }
    if (introDone && shadow < 1) {
      shadow = Math.min(1, shadow + 0.09);
      moving = true;
    }
    draw();
    raf = moving || pointer ? requestAnimationFrame(step) : 0;
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(step);
  };

  resize();
  new ResizeObserver(resize).observe(box);
  if (reduced) return;

  for (const p of particles) {
    p.x = p.hx;
    p.y = p.hy - cell * (3 + Math.random() * 4);
    p.delay = delayFor(p);
    p.alpha = 0;
  }
  whenIntroDone().then(kick);

  const move = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    kick();
  };
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerdown", move);
  box.addEventListener("pointerleave", () => {
    pointer = null;
    kick();
  });
}
