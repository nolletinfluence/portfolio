export type FigureName = "coin" | "plane" | "head" | "car" | "ticket";

type Draw = (ctx: CanvasRenderingContext2D) => void;

const shape = (ctx: CanvasRenderingContext2D, fill: string, path: string) => {
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(path));
};
const disc = (ctx: CanvasRenderingContext2D, fill: string, x: number, y: number, rx: number, ry = rx) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};
const line = (ctx: CanvasRenderingContext2D, stroke: string, width: number, path: string) => {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.stroke(new Path2D(path));
};

const coin: Draw = (ctx) => {
  disc(ctx, "#0a0a0a", 50, 50, 48);
  disc(ctx, "#ffe48a", 50, 50, 42);
  disc(ctx, "#141414", 50, 50, 38.5);
  shape(
    ctx,
    "#ffe48a",
    "M36 27h18c9 0 14.500 4.500 14.500 11.500 0 5-2.500 8.500-7 10.200 5.700 1.500 9 5.600 9 11.300C70.500 68.500 64.500 73 55 73H36zM45 34.500v11h8c4.300 0 6.500-2 6.500-5.500s-2.200-5.500-6.500-5.500zM45 53v12.500h9c4.700 0 7.200-2.200 7.200-6.200S58.700 53 54 53z",
  );
  shape(ctx, "#ffe48a", "M44 20h5.500v9H44zM53.500 20H59v9h-5.500zM44 71h5.500v9H44zM53.500 71H59v9h-5.500z");
};

const plane: Draw = (ctx) => {
  shape(ctx, "#8ea8f2", "M97 8 34 60l6 33 13-20z");
  shape(ctx, "#ffffff", "M97 8 3 46l31 14z");
  shape(ctx, "#dfe7ff", "M97 8 45 65l33 23z");
};

const head: Draw = (ctx) => {
  shape(ctx, "#0d1b33", "M4 100c2-14 12-20 27-23l8-6h22l8 6c15 3 25 9 27 23z");
  shape(ctx, "#b9c6dc", "M39 60h22v13c-6 6-16 6-22 0z");
  shape(ctx, "#0d1b33", "M37 70c8 6 18 6 26 0l3 9c-10 7-22 7-32 0z");
  shape(ctx, "#ffffff", "M29 32c0-18 42-18 42 0 1 14-3 26-9 32-6 6.500-18 6.500-24 0-6-6-10-18-9-32z");
  shape(ctx, "#cdd7e8", "M60 22c12 2 11 12 11 14 0 12-3.500 23-9 28-3 3.300-7 5-11 5 9-9 13-24 9-47z");
  shape(ctx, "#24407a", "M27 38C22 12 38 5 52 6c17 0 25 12 21 32-2-8-6-13-11-15-8 5-20 5-27 1-4 3-7 8-8 14z");
  line(ctx, "#0d1b33", 2.2, "M35.500 38.500q5-2.500 9.500 0M55 38.500q5-2.500 9.500 0");
  line(ctx, "#0d1b33", 1.8, "M37 44q3.500 2 7 0M56 44q3.500 2 7 0M50 43l-2.500 10q2.500 1.500 5 0M44 60q6 2 12 0");
  line(ctx, "#1f6fe5", 5.5, "M25 40C22 8 34 1.500 50 1.500S78 8 75 40");
  shape(
    ctx,
    "#1f6fe5",
    "M19 34h8c3 0 4 1.500 4 4v16c0 2.500-1 4-4 4h-8c-4-3-5-7-5-12s1-9 5-12zM81 34h-8c-3 0-4 1.500-4 4v16c0 2.500 1 4 4 4h8c4-3 5-7 5-12s-1-9-5-12z",
  );
};

const car: Draw = (ctx) => {
  shape(
    ctx,
    "#ffffff",
    "M3 62c0-9 3-13 9-15l8-17c2-4 5-6 10-6h30c5 0 8 2 11 6l10 15 12 4c4 1.500 5 5 5 10v6c0 3-1 5-4 5H7c-3 0-4-2-4-5z",
  );
  shape(ctx, "#e4d3d5", "M3 61h95v4c0 3-1 5-4 5H7c-3 0-4-2-4-5z");
  shape(ctx, "#4a0a12", "M24 32c1-2 2.500-3 5-3h13v16H18zM46 29h13c3 0 5 1 7 4l8 12H46z");
  shape(ctx, "#ffd23f", "M88 50l7 2.500c1.500 1 2 2.500 2 4.500h-7c-2-1-3-4-2-7z");
  shape(ctx, "#ff6b6b", "M4 52h5v6H3.400z");
  line(ctx, "#c9aeb2", 1.4, "M44 29v32M20 51h5M49 51h5");
  for (const x of [24, 76]) {
    disc(ctx, "#0a0a0a", x, 69, 12.5);
    disc(ctx, "#f1e8e9", x, 69, 6.5);
    disc(ctx, "#0a0a0a", x, 69, 2.4);
  }
};

const pass = (ctx: CanvasRenderingContext2D, body: string, stub: string) => {
  shape(ctx, body, "M-44-24H17a5 5 0 0 0 10 0h17q4 0 4 4v40q0 4-4 4H27a5 5 0 0 0-10 0h-61q-4 0-4-4v-40q0-4 4-4z");
  shape(ctx, stub, "M27-24h17q4 0 4 4v40q0 4-4 4H27a5 5 0 0 0-5-5v-38a5 5 0 0 0 5-5z");
};
const ticket: Draw = (ctx) => {
  ctx.translate(50, 50);
  ctx.scale(0.92, 0.92);
  ctx.save();
  ctx.translate(3, 13);
  ctx.rotate(0.22);
  pass(ctx, "#7d0a26", "#5c0519");
  ctx.restore();
  ctx.translate(-1, -9);
  ctx.rotate(-0.24);
  pass(ctx, "#e01743", "#b50d33");
  line(ctx, "#ffffff", 6.5, "M-37-13l9.500 13L-18-13M-27.500 0v14");
  line(ctx, "#ffd9e0", 3, "M-7-11H9M-7-2H9M-7 7H3");
  line(ctx, "#ffd9e0", 2, "M22-15v3M22-7v3M22 1v3M22 9v3");
  line(ctx, "#ffffff", 2.2, "M31-13v26M35-13v26M40-13v26");
};

const DRAWINGS: Record<FigureName, Draw> = { coin, plane, head, car, ticket };
const PIXELS = 400;
const LAYERS = 4;

export interface Figure {
  readonly spots: Float32Array;
  readonly paint: Uint8Array;
  readonly tile: number;
}

export function buildFigure(name: FigureName, columns: number, rows: number, back: boolean): Figure {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = PIXELS;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("figure: no 2d context");
  ctx.scale(PIXELS / 100, PIXELS / 100);
  DRAWINGS[name](ctx);
  const { data } = ctx.getImageData(0, 0, PIXELS, PIXELS);
  const at = (x: number, y: number) => (Math.floor(y * PIXELS) * PIXELS + Math.floor(x * PIXELS)) * 4;

  const total = columns * rows;
  const lattice = (step: number) => {
    const found: [number, number][] = [];
    for (let y = step / 2; y < 1; y += step)
      for (let x = step / 2; x < 1; x += step) if ((data[at(x, y) + 3] ?? 0) > 127) found.push([x, y]);
    return found;
  };
  let fine = 0.004;
  let coarse = 0.08;
  for (let i = 0; i < 12; i++) {
    const middle = (fine + coarse) / 2;
    if (lattice(middle).length > total) fine = middle;
    else coarse = middle;
  }
  const points = lattice(coarse);

  const spots = new Float32Array(total * LAYERS);
  const paint = new Uint8Array(total * LAYERS);
  for (let i = 0; i < total; i++) {
    const spare = i >= points.length;
    const [x, y] = points[spare ? (i * 7919) % points.length : i] ?? [0.5, 0.5];
    spots.set([x * 2 - 1, 1 - y * 2, back ? -1 : spare ? -0.5 : 1, 0], i * LAYERS);
    const from = at(x, y);
    const shade = back ? 0.7 : 1;
    for (let c = 0; c < 3; c++) paint[i * LAYERS + c] = (data[from + c] ?? 0) * shade;
    paint[i * LAYERS + 3] = 255;
  }
  return { spots, paint, tile: coarse * 2 };
}
