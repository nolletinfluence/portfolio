import type { ScenePlayer } from "../model/player";

const POINTS = 700;
const SPIN_MS = 6000;
const TILT = 0.35;

function fibonacciSphere(count: number): Array<readonly [number, number, number]> {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r] as const;
  });
}

export function createGlobe(host: HTMLElement, reducedMotion: boolean): ScenePlayer {
  const canvas = host.appendChild(document.createElement("canvas"));
  const ctx = canvas.getContext("2d");
  if (!ctx) return { reset() {}, settle() {}, play() {} };
  const points = fibonacciSphere(POINTS);
  let width = 0;
  let height = 0;
  let angle = 0.6;
  let until = 0;
  let raf = 0;

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * 0.36;
    const cx = width / 2;
    const cy = height / 2;
    ctx.strokeStyle = "rgba(255,90,31,0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 1.5, radius * 0.32, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const ct = Math.cos(TILT);
    const st = Math.sin(TILT);
    for (const [x, y, z] of points) {
      const x1 = x * ca + z * sa;
      const z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      if (z2 < -0.15) continue;
      const front = (z2 + 0.15) / 1.15;
      const lit = x1 < -0.2 && y2 < 0.1;
      ctx.fillStyle = lit ? `rgba(255,90,31,${0.35 + front * 0.65})` : `rgba(237,235,230,${0.1 + front * 0.6})`;
      const size = 1.2 + front * 1.6;
      ctx.fillRect(cx + x1 * radius - size / 2, cy + y2 * radius - size / 2, size, size);
    }
  };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  const tick = (now: number) => {
    const left = until - now;
    angle += 0.002 + 0.01 * Math.min(1, Math.max(0, left / 2000));
    draw();
    raf = left > 0 ? requestAnimationFrame(tick) : 0;
  };

  new ResizeObserver(resize).observe(host);

  return {
    reset() {},
    settle() {},
    play() {
      if (reducedMotion) return;
      until = performance.now() + SPIN_MS;
      if (!raf) raf = requestAnimationFrame(tick);
    },
  };
}
