export const STEMS = "M11 53V19l13 9v25zM40 26V11h13v35z";
export const BLADE = "M11 11h13l29 42H40z";

const VIEW = { from: 11, size: 42 };
const RESOLUTION = 1200;

export function drawMark(ink: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = RESOLUTION;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("mark: no 2d context");
  const scale = RESOLUTION / VIEW.size;
  ctx.scale(scale, scale);
  ctx.translate(-VIEW.from, -VIEW.from);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(STEMS));
  ctx.fill(new Path2D(BLADE));
  return canvas;
}
