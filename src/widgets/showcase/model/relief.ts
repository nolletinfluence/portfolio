import { clamp } from "@shared/lib";

export const RELIEF_SIZE = 256;

const S = RELIEF_SIZE;

const bump = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
  Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));

const dome = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, depth: number) =>
  Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)) * depth;

function blur(src: Float32Array, passes: number): Float32Array {
  let from = src;
  for (let n = 0; n < passes; n++) {
    const to = from.slice();
    for (let j = 1; j < S - 1; j++)
      for (let i = 1; i < S - 1; i++) {
        let sum = 0;
        for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) sum += from[(j + v) * S + i + u] ?? 0;
        to[j * S + i] = sum / 9;
      }
    from = to;
  }
  return from;
}

function shape(x: number, y: number): number {
  const head = dome(x, y, 0.5, 0.4, 0.165, 0.32, 0.19);
  const neck = y > 0.5 ? Math.sqrt(Math.max(0, 1 - ((x - 0.505) / 0.13) ** 2)) * 0.08 * clamp((y - 0.5) * 12, 0, 1) : 0;
  const body = dome(x, y, 0.51, 1.12, 0.5, 0.56, 0.2);
  return (
    Math.max(head, neck, body) +
    bump(x, y, 0.494, 0.44, 0.026, 0.06) * 0.03 +
    bump(x, y, 0.495, 0.462, 0.036, 0.022) * 0.016 +
    bump(x, y, 0.5, 0.375, 0.1, 0.02) * 0.005 -
    bump(x, y, 0.434, 0.402, 0.034, 0.024) * 0.012 -
    bump(x, y, 0.553, 0.4, 0.034, 0.024) * 0.012 +
    bump(x, y, 0.41, 0.46, 0.036, 0.032) * 0.01 +
    bump(x, y, 0.58, 0.46, 0.036, 0.032) * 0.01
  );
}

export function buildRelief(photo: CanvasImageSource): Uint8Array {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("relief: no 2d context");
  ctx.drawImage(photo, 0, 0, S, S);
  const pixels = ctx.getImageData(0, 0, S, S).data;

  const height = new Float32Array(S * S);
  const lum = new Float32Array(S * S);
  const skin = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    const [r = 0, g = 0, b = 0] = pixels.subarray(i * 4, i * 4 + 3);
    const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    lum[i] = light;
    skin[i] = clamp((r - b - 14) / 40, 0, 1) * clamp((light - 0.22) * 5, 0, 1);
    height[i] = shape((i % S) / S, Math.floor(i / S) / S);
  }

  const softLum = blur(lum, 5);
  const softSkin = blur(skin, 8);
  const base = blur(height, 10);
  for (let i = 0; i < S * S; i++) {
    const y = Math.floor(i / S) / S;
    const chin = 1 - clamp((y - 0.5) * 14, 0, 1);
    base[i] = (base[i] ?? 0) + ((softLum[i] ?? 0) - 0.7) * (softSkin[i] ?? 0) * 0.012 * chin;
  }
  const surface = blur(base, 2);

  const normals = new Uint8Array(S * S * 4);
  const at = (i: number, j: number) => surface[clamp(j, 0, S - 1) * S + clamp(i, 0, S - 1)] ?? 0;
  for (let j = 0; j < S; j++)
    for (let i = 0; i < S; i++) {
      const dx = ((at(i - 1, j) - at(i + 1, j)) * S) / 2;
      const dy = ((at(i, j + 1) - at(i, j - 1)) * S) / 2;
      const length = Math.hypot(dx, dy, 1);
      normals.set([dx, dy, 1].map((v) => ((v / length) * 0.5 + 0.5) * 255).concat(255), (j * S + i) * 4);
    }
  return normals;
}
