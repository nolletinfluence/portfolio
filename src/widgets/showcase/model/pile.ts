import { makeBody, World, type Body } from "./physics";
import type { Plate } from "./wall";

export const MAX_PLATES = 24;

export interface Bounds {
  readonly left: number;
  readonly right: number;
  readonly floor: number;
  readonly ceiling: number;
}

export interface Pile {
  readonly world: World;
  readonly pivots: Float32Array;
  readonly moves: Float32Array;
  readonly plates: ReadonlyMap<number, Body>;
  readonly sync: () => void;
}

const WALL = 2;
const LIFT = 0.004;

export function buildPile(plates: readonly Plate[], width: number, height: number, bounds: Bounds): Pile {
  const pivots = new Float32Array(MAX_PLATES * 2);
  const moves = new Float32Array(MAX_PLATES * 4);
  const loose = new Map<number, Body>();
  plates.slice(0, MAX_PLATES).forEach((plate, i) => {
    const x = (plate.x + plate.width / 2 - 0.5) * width;
    const y = (0.5 - plate.y - plate.height / 2) * height;
    pivots.set([x, y], i * 2);
    if (plate.loose) loose.set(i, makeBody(x, y, (plate.width * width) / 2, (plate.height * height) / 2));
  });
  const { left, right, floor, ceiling } = bounds;
  const middle = (left + right) / 2;
  const world = new World([
    ...loose.values(),
    makeBody(middle, floor - WALL, right - left + WALL, WALL, true),
    makeBody(middle, ceiling + WALL, right - left + WALL, WALL, true),
    makeBody(left - WALL, (floor + ceiling) / 2, WALL, ceiling - floor, true),
    makeBody(right + WALL, (floor + ceiling) / 2, WALL, ceiling - floor, true),
  ]);
  const sync = () => {
    for (const [i, body] of loose)
      moves.set([body.x - (pivots[i * 2] ?? 0), body.y - (pivots[i * 2 + 1] ?? 0), body.angle, LIFT], i * 4);
  };
  return { world, pivots, moves, plates: loose, sync };
}
