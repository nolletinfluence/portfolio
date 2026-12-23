export interface Body {
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  readonly halfWidth: number;
  readonly halfHeight: number;
  readonly fixed: boolean;
  free: boolean;
}

interface Contact {
  readonly x: number;
  readonly y: number;
  readonly nx: number;
  readonly ny: number;
  readonly gap: number;
  readonly key: string;
  push: number;
  drag: number;
}

interface Corner {
  x: number;
  y: number;
  key: string;
}

const STEP = 1 / 120;
const ITERATIONS = 12;
const SLOP = 0.002;
const BIAS = 0.2;
const FRICTION = 0.45;
const BOUNCE = 0.18;
const BOUNCE_SPEED = 0.6;
const WAKE_SPEED = 0.12;
const REST_SPEED = 0.03;
const REST_TIME = 0.5;
const MAX_SPEED = 9;

const inverseMass = (body: Body) => (body.free ? 1 / (4 * body.halfWidth * body.halfHeight) : 0);
const inverseInertia = (body: Body) =>
  body.free ? (3 * inverseMass(body)) / (body.halfWidth ** 2 + body.halfHeight ** 2) : 0;

export const makeBody = (x: number, y: number, halfWidth: number, halfHeight: number, fixed = false): Body => ({
  x,
  y,
  angle: 0,
  vx: 0,
  vy: 0,
  spin: 0,
  halfWidth,
  halfHeight,
  fixed,
  free: false,
});

const clip = (points: Corner[], nx: number, ny: number, offset: number, edge: string): Corner[] => {
  const [a, b] = points;
  if (!a || !b) return [];
  const da = nx * a.x + ny * a.y - offset;
  const db = nx * b.x + ny * b.y - offset;
  const kept: Corner[] = [];
  if (da <= 0) kept.push(a);
  if (db <= 0) kept.push(b);
  if (da * db < 0) {
    const t = da / (da - db);
    kept.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y), key: `${da > 0 ? a.key : b.key}${edge}` });
  }
  return kept;
};

function touch(a: Body, b: Body): Contact[] {
  const cosA = Math.cos(a.angle);
  const sinA = Math.sin(a.angle);
  const cosB = Math.cos(b.angle);
  const sinB = Math.sin(b.angle);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const c = Math.abs(cosA * cosB + sinA * sinB);
  const s = Math.abs(sinA * cosB - cosA * sinB);

  const ax = cosA * dx + sinA * dy;
  const ay = -sinA * dx + cosA * dy;
  const bx = cosB * dx + sinB * dy;
  const by = -sinB * dx + cosB * dy;
  const gaps = [
    Math.abs(ax) - a.halfWidth - (c * b.halfWidth + s * b.halfHeight),
    Math.abs(ay) - a.halfHeight - (s * b.halfWidth + c * b.halfHeight),
    Math.abs(bx) - b.halfWidth - (c * a.halfWidth + s * a.halfHeight),
    Math.abs(by) - b.halfHeight - (s * a.halfWidth + c * a.halfHeight),
  ];
  if (gaps.some((gap) => gap > 0)) return [];

  let axis = 0;
  for (let i = 1; i < 4; i++) if ((gaps[i] ?? 0) > 0.95 * (gaps[axis] ?? 0) + 0.001) axis = i;

  const onA = axis < 2;
  const base = onA ? a : b;
  const other = onA ? b : a;
  const [cos, sin] = onA ? [cosA, sinA] : [cosB, sinB];
  const along = onA ? (axis === 0 ? ax : ay) : axis === 2 ? -bx : -by;
  const side = along > 0 ? 1 : -1;
  const wide = axis % 2 === 0;
  const nx = (wide ? cos : -sin) * side;
  const ny = (wide ? sin : cos) * side;
  const tx = wide ? -sin : cos;
  const ty = wide ? cos : sin;
  const reach = wide ? base.halfWidth : base.halfHeight;
  const span = wide ? base.halfHeight : base.halfWidth;

  const [oc, os] = onA ? [cosB, sinB] : [cosA, sinA];
  const lx = -(oc * nx + os * ny);
  const ly = -(-os * nx + oc * ny);
  const corner = (sx: number, sy: number, key: string): Corner => ({
    x: other.x + oc * sx * other.halfWidth - os * sy * other.halfHeight,
    y: other.y + os * sx * other.halfWidth + oc * sy * other.halfHeight,
    key,
  });
  let points: Corner[];
  if (Math.abs(lx) > Math.abs(ly)) {
    const sx = lx > 0 ? 1 : -1;
    points = [corner(sx, -1, `${sx}-`), corner(sx, 1, `${sx}+`)];
  } else {
    const sy = ly > 0 ? 1 : -1;
    points = [corner(-1, sy, `-${sy}`), corner(1, sy, `+${sy}`)];
  }
  const centre = tx * base.x + ty * base.y;
  points = clip(points, tx, ty, centre + span, "r");
  points = clip(points, -tx, -ty, -centre + span, "l");

  const front = nx * base.x + ny * base.y + reach;
  const flip = onA ? 1 : -1;
  return points.flatMap((point) => {
    const gap = nx * point.x + ny * point.y - front;
    if (gap > 0) return [];
    return {
      x: point.x - nx * gap,
      y: point.y - ny * gap,
      nx: nx * flip,
      ny: ny * flip,
      gap,
      key: `${axis}${point.key}`,
      push: 0,
      drag: 0,
    };
  });
}

const shove = (body: Body, px: number, py: number, rx: number, ry: number) => {
  const mass = inverseMass(body);
  body.vx += px * mass;
  body.vy += py * mass;
  body.spin += (rx * py - ry * px) * inverseInertia(body);
};

export class World {
  readonly gravity = { x: 0, y: -3.4 };
  private readonly pairs = new Map<string, Contact[]>();
  private held: { body: Body; rx: number; ry: number; x: number; y: number } | null = null;
  private spare = 0;
  private calm = REST_TIME;

  constructor(readonly bodies: readonly Body[]) {}

  get active(): boolean {
    return this.held !== null || this.calm < REST_TIME;
  }

  stir(): void {
    if (this.bodies.some((body) => body.free)) this.calm = 0;
  }

  release(body: Body): void {
    if (body.fixed) return;
    body.free = true;
    this.calm = 0;
  }

  kick(body: Body, vx: number, vy: number, spin: number): void {
    this.release(body);
    body.vx += vx;
    body.vy += vy;
    body.spin += spin;
  }

  pick(x: number, y: number): Body | undefined {
    return this.bodies.findLast((body) => {
      if (body.fixed) return false;
      const cos = Math.cos(body.angle);
      const sin = Math.sin(body.angle);
      const dx = x - body.x;
      const dy = y - body.y;
      return Math.abs(cos * dx + sin * dy) < body.halfWidth && Math.abs(-sin * dx + cos * dy) < body.halfHeight;
    });
  }

  grab(body: Body, x: number, y: number): void {
    this.release(body);
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    const dx = x - body.x;
    const dy = y - body.y;
    this.held = { body, rx: cos * dx + sin * dy, ry: -sin * dx + cos * dy, x, y };
  }

  drag(x: number, y: number): void {
    if (this.held) [this.held.x, this.held.y] = [x, y];
  }

  drop(): void {
    this.held = null;
    this.calm = 0;
  }

  advance(dt: number): void {
    if (!this.active) return;
    this.spare = Math.min(this.spare + dt, 0.05);
    while (this.spare >= STEP) {
      this.spare -= STEP;
      this.step();
    }
  }

  private step(): void {
    const { bodies } = this;
    for (const body of bodies) {
      if (!body.free) continue;
      body.vx += this.gravity.x * STEP;
      body.vy += this.gravity.y * STEP;
    }
    this.pull();
    this.meet();
    for (let i = 0; i < ITERATIONS; i++) this.solve();

    let fastest = 0;
    for (const body of bodies) {
      if (!body.free) continue;
      const speed = Math.hypot(body.vx, body.vy);
      if (speed > MAX_SPEED) {
        body.vx *= MAX_SPEED / speed;
        body.vy *= MAX_SPEED / speed;
      }
      body.spin *= 0.998;
      body.x += body.vx * STEP;
      body.y += body.vy * STEP;
      body.angle += body.spin * STEP;
      fastest = Math.max(fastest, speed, Math.abs(body.spin) * body.halfWidth);
    }
    this.calm = fastest < REST_SPEED ? this.calm + STEP : 0;
  }

  private pull(): void {
    if (!this.held) return;
    const { body, rx, ry, x, y } = this.held;
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    const ax = cos * rx - sin * ry;
    const ay = sin * rx + cos * ry;
    const vx = body.vx - body.spin * ay;
    const vy = body.vy + body.spin * ax;
    const weight = 1 / (inverseMass(body) + inverseInertia(body) * (rx * rx + ry * ry));
    shove(body, ((x - body.x - ax) * 22 - vx) * weight * 0.35, ((y - body.y - ay) * 22 - vy) * weight * 0.35, ax, ay);
    body.spin *= 0.96;
  }

  private meet(): void {
    const { bodies, pairs } = this;
    for (let i = 0; i < bodies.length; i++)
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        if (!a || !b) continue;
        const key = `${i}-${j}`;
        const contacts = a.free || b.free ? touch(a, b) : [];
        if (!contacts.length) {
          pairs.delete(key);
          continue;
        }
        const speed = Math.hypot(a.vx - b.vx, a.vy - b.vy);
        if (speed > WAKE_SPEED) for (const body of [a, b]) if (!body.free && !body.fixed) body.free = true;
        const before = pairs.get(key);
        for (const contact of contacts) {
          const same = before?.find((old) => old.key === contact.key);
          if (!same) continue;
          contact.push = same.push;
          contact.drag = same.drag;
          const px = contact.push * contact.nx - contact.drag * contact.ny;
          const py = contact.push * contact.ny + contact.drag * contact.nx;
          shove(a, -px, -py, contact.x - a.x, contact.y - a.y);
          shove(b, px, py, contact.x - b.x, contact.y - b.y);
        }
        pairs.set(key, contacts);
      }
  }

  private solve(): void {
    for (const [key, contacts] of this.pairs) {
      const [i, j] = key.split("-");
      const a = this.bodies[Number(i)];
      const b = this.bodies[Number(j)];
      if (!a || !b) continue;
      const mass = inverseMass(a) + inverseMass(b);
      const ia = inverseInertia(a);
      const ib = inverseInertia(b);
      for (const contact of contacts) {
        const { nx, ny } = contact;
        const rax = contact.x - a.x;
        const ray = contact.y - a.y;
        const rbx = contact.x - b.x;
        const rby = contact.y - b.y;
        const speed = (dx: number, dy: number) =>
          (b.vx - b.spin * rby - a.vx + a.spin * ray) * dx + (b.vy + b.spin * rbx - a.vy - a.spin * rax) * dy;
        const share = (dx: number, dy: number) =>
          mass + ia * (rax * dy - ray * dx) ** 2 + ib * (rbx * dy - rby * dx) ** 2;
        const apply = (px: number, py: number) => {
          shove(a, -px, -py, rax, ray);
          shove(b, px, py, rbx, rby);
        };

        const closing = speed(nx, ny);
        const rebound = contact.push === 0 && closing < -BOUNCE_SPEED ? -closing * BOUNCE : 0;
        const target = Math.max((-BIAS / STEP) * Math.min(0, contact.gap + SLOP), rebound);
        const push = Math.max(contact.push + (target - closing) / share(nx, ny), 0);
        apply((push - contact.push) * nx, (push - contact.push) * ny);
        contact.push = push;

        const limit = FRICTION * contact.push;
        const slide = speed(-ny, nx);
        const drag = Math.max(-limit, Math.min(limit, contact.drag - slide / share(-ny, nx)));
        apply((drag - contact.drag) * -ny, (drag - contact.drag) * nx);
        contact.drag = drag;
      }
    }
  }
}
