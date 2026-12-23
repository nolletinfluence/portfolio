import type { Tone } from "@entities/project";

export const PAGE_REACH = 1580;

const WIDTH = 780;
const HEIGHT = 216;
const CARD = { x: 26, y: 20, width: 728, height: 158, radius: 44 };
const ICON = 98;

const PAGE_DELAY = 1.5;
const PAGE_LEGS = [
  { from: 0, to: 0.46, move: 1.9, hold: 1.3 },
  { from: 0.46, to: 1, move: 2.1, hold: 1.5 },
  { from: 1, to: 0, move: 1.7, hold: 0 },
] as const;
const PAGE_PERIOD = 15;
const PING_DELAY = 1.7;
const PING_IN = 0.6;
const PING_HOLD = 3.6;
const PING_OUT = 0.45;
const PING_PERIOD = 13;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const spring = (t: number) => 1 - Math.cos(t * Math.PI * 1.5) * (1 - t) ** 2;

export function pageAt(seconds: number): number {
  let t = (seconds % PAGE_PERIOD) - PAGE_DELAY;
  if (t <= 0) return 0;
  for (const { from, to, move, hold } of PAGE_LEGS) {
    if (t < move) return from + (to - from) * ease(t / move);
    t -= move;
    if (t < hold) return to;
    t -= hold;
  }
  return 0;
}

export function pingAt(seconds: number): number {
  let t = (seconds % PING_PERIOD) - PING_DELAY;
  if (t <= 0) return 0;
  if (t < PING_IN) return spring(t / PING_IN);
  t -= PING_IN;
  if (t < PING_HOLD) return 1;
  t -= PING_HOLD;
  return t < PING_OUT ? 1 - ease(t / PING_OUT) : 0;
}

export async function drawPing(from: string, text: string, tone: Tone): Promise<HTMLCanvasElement> {
  const face = getComputedStyle(document.body).fontFamily;
  const fonts = { from: `600 33px ${face}`, text: `400 33px ${face}`, icon: `600 60px ${face}` };
  await Promise.allSettled(Object.values(fonts).map((font) => document.fonts.load(font, from + text)));
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("live: no 2d context");

  const { x, y, width, height, radius } = CARD;
  ctx.shadowColor = "rgb(0 0 0 / 0.35)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#f6f6f8";
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
  ctx.shadowColor = "transparent";

  const iconX = x + 30;
  const iconY = y + (height - ICON) / 2;
  ctx.fillStyle = tone.bg;
  ctx.beginPath();
  ctx.roundRect(iconX, iconY, ICON, ICON, 24);
  ctx.fill();
  ctx.fillStyle = tone.ink;
  ctx.font = fonts.icon;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(from.slice(0, 1), iconX + ICON / 2, iconY + ICON / 2 + 4);

  const textX = iconX + ICON + 26;
  ctx.textAlign = "left";
  ctx.fillStyle = "#0a0a0a";
  ctx.font = fonts.from;
  ctx.fillText(from, textX, y + 54);
  ctx.font = fonts.text;
  ctx.fillStyle = "#3a3a40";
  ctx.fillText(text, textX, y + 104, x + width - textX - 28);
  return canvas;
}
