import { clamp } from "@shared/lib";
import shadowFragment from "../shaders/shadow.frag.glsl?raw";
import shadowVertex from "../shaders/shadow.vert.glsl?raw";
import shardsFragment from "../shaders/shards.frag.glsl?raw";
import shardsVertex from "../shaders/shards.vert.glsl?raw";
import { buildFigure, type Figure, type FigureName } from "./figures";
import {
  CONTEXT,
  createProgram,
  createTexture,
  dataTexture,
  elementBitmap,
  imageTexture,
  loadBitmap,
  type Texture,
} from "./gl";
import { paintIcon } from "./icon";
import { drawPing, PAGE_REACH, pageAt, pingAt } from "./live";
import { drawMark } from "./mark";
import { buildRelief, RELIEF_SIZE } from "./relief";
import { buildPile, type Pile } from "./pile";
import { drawWall, type Plate } from "./wall";

type Pair = [number, number];
type Box = [x: number, y: number, width: number, height: number];

interface Swarm {
  readonly boxes: [Box, Box];
  readonly turns: [Pair, Pair];
  readonly textures: [Texture, Texture];
  readonly lit: Pair;
  readonly depth: Pair;
  readonly grid: Pair;
  readonly radius: Pair;
  readonly bezel: Pair;
  readonly satellite: boolean;
  readonly pair: Pair;
  readonly figure: FigureName | undefined;
}

const TALL = "(max-aspect-ratio: 1/1)";
const MAX_DPR = 2;
const SETTLE_MS = 420;
const INTRO_MS = 2900;
const LIGHT_MS = 2200;
const BLAST_MS = 4000;
const UNLIT = -1;
const IDLE_MS = 15000;
const TILT_DEGREES = 22;
const TILT_STEP = 0.05;
const TEASE_DELAY_MS = 1600;
const TEASE_MS = 2800;
const TEASE_EVERY_MS = 7000;
const TEASE_TIMES = 3;
const TEASE_PEAK = 0.17;
const TEASE_FADE = 5;
const SLOW_MS = 45;
const SLOW_SAMPLE = 45;
const SLOW_STREAK = 2;
const GAP_MS = 250;
const MIN_DPR = 1.25;
const PHONE_BEZEL = 0.014;
const MINI_BEZEL = 0.016;
const BAR_BOTTOM = 66;
const PHONE_GAP = 14;
const MARK_GAP = 32;
const SINK_SPEED = 9;
const NARROW = 0.7;
const MINI_LIFT = 0.17;
const PUSH = 0.45;

const item = <T>(list: readonly T[], index: number): T => list[index] as T;
const BURST = 0;
const PLANET = 3;
const GALAXY = 6;
const FIGURE = 7;
const FIGURES: Partial<Record<string, FigureName | "planet">> = {
  works: "coin",
  send: "plane",
  mervey: "planet",
  bd: "head",
  carpal: "car",
  younee: "ticket",
};
const ACTS: Record<FigureName, readonly [x: number, y: number, yaw: number, roll: number]> = {
  coin: [0, 0, Math.PI * 2, 0],
  plane: [1.9, 0.75, 1.1, 0.35],
  head: [0, 0, 2.6, 0],
  car: [2.2, 0, 0.7, 0],
  ticket: [0, 0, 2, -1.1],
};
const MAIN_GRID: Pair = [132, 78];
const TALL_GRID: Pair = [64, 104];
const MINI_GRID: Pair = [34, 72];
const MAIN_CELL: Pair = [14.4, 17];
const TALL_CELL: Pair = [15.6, 14];
const FIRST_TO_FALL = "Kafka";
const FALL_DELAY_MS = 3200;
const BLAST_REACH = 0.9;
const CEILING = 1.06;
const TILT_PULL = 2.4;

const smooth = (t: number) => t * t * (3 - 2 * t);
const phoneRatio = (screen: number, bezel: number) => screen * (1 - 2 * bezel) + 2 * bezel;

export async function runStage(root: HTMLElement, onLost: () => void): Promise<void> {
  const canvas = root.querySelector<HTMLCanvasElement>("[data-canvas]");
  const wipe = root.querySelector<HTMLElement>("[data-wipe]");
  const portrait = root.querySelector<HTMLImageElement>("[data-portrait]");
  const gl = canvas?.getContext("webgl2", CONTEXT);
  if (!canvas || !wipe || !portrait || !gl) throw new Error("showcase: WebGL 2 is not available");

  let stopped = false;
  canvas.addEventListener("webglcontextlost", () => {
    if (stopped) return;
    stopped = true;
    onLost();
  });

  const scenes = [...root.querySelectorAll<HTMLElement>("[data-scene]")];
  const last = scenes.length - 1;
  const stack = scenes.findIndex((scene) => scene.dataset["scene"] === "stack");
  const tones = scenes.map((scene) => ({ bg: scene.dataset["bg"] ?? "", ink: scene.dataset["ink"] ?? "" }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const tallScreen = matchMedia(TALL);
  const isBare = (i: number) => i === 0 || i === stack || i === last;

  const shards = createProgram(gl, shardsVertex, shardsFragment);
  const shadow = createProgram(gl, shadowVertex, shadowFragment);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const photo = await elementBitmap(portrait);
  if (stopped) return;
  const face = imageTexture(gl, photo);
  const blank = document.createElement("canvas");
  blank.width = blank.height = 1;
  const empty: Texture = { ...imageTexture(gl, blank), ratio: tallScreen.matches ? 0.46 : 1.86 };
  const mark = imageTexture(gl, drawMark(item(tones, last).ink));
  const screens: Texture[] = scenes.map((_, i) => (i === 0 ? face : i === last ? mark : empty));
  let dirty = true;
  const minis: (Texture | null)[] = scenes.map(() => null);
  const strips: (Texture | null)[] = scenes.map(() => null);
  const live = { scene: -1, since: 0, value: 0 };
  const relief = buildRelief(photo);
  gl.activeTexture(gl.TEXTURE2);
  createTexture(gl, () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, RELIEF_SIZE, RELIEF_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, relief),
  );
  gl.activeTexture(gl.TEXTURE0);

  const plates = new Map<boolean, readonly Plate[]>();
  let pile: Pile | null = null;
  let landedAt = 0;
  const loaded = new Map<string, Promise<Texture>>();
  const load = (key: string, source: () => Promise<ImageBitmap | HTMLCanvasElement>) => {
    const known = loaded.get(key);
    if (known) return known;
    const texture = source().then((image) => imageTexture(gl, image));
    loaded.set(key, texture);
    texture.then(
      () => (dirty = true),
      () => loaded.delete(key),
    );
    return texture;
  };
  const loadScreen = async (i: number): Promise<void> => {
    const scene = item(scenes, i);
    if (i === 0 || i === last) return;
    const tall = tallScreen.matches;
    const { desktop = "", mobile = "" } = scene.dataset;
    const show = (texture: Texture) => {
      if (tallScreen.matches === tall) screens[i] = texture;
    };
    const { name: figure } = flightTo(i);
    if (figure) {
      troupeOf(figure, tall ? TALL_GRID : MAIN_GRID, false);
      if (!tall) troupeOf(figure, MINI_GRID, true);
    }
    if (i === stack) {
      const groups = [...scene.querySelectorAll("[data-group]")].map((group) => ({
        title: group.querySelector("dt")?.textContent ?? "",
        items: [...group.querySelectorAll("dd")].map((dd) => dd.textContent ?? ""),
      }));
      const grid = tall ? TALL_GRID : MAIN_GRID;
      await load(`wall-${tall}`, async () => {
        const wall = await drawWall(groups, grid, tall ? TALL_CELL : MAIN_CELL);
        plates.set(tall, wall.plates);
        return wall.canvas;
      }).then((texture) => {
        const fresh = screens[stack] !== texture;
        show(texture);
        if (fresh || !pile) stackAgain();
      }, console.error);
      return;
    }
    const main = tall ? mobile : desktop;
    await Promise.all([
      load(main, () => loadBitmap(main)).then(show, console.error),
      tall || load(mobile, () => loadBitmap(mobile)).then((texture) => (minis[i] = texture), console.error),
    ]);
  };
  const loadStrip = async (i: number): Promise<void> => {
    const { scroll, pingFrom = "", pingText = "" } = item(scenes, i).dataset;
    if (strips[i] || (!scroll && !pingText)) return;
    const source = scroll ? () => loadBitmap(scroll) : () => drawPing(pingFrom, pingText, item(tones, i));
    await load(scroll ?? `ping-${i}`, source).then((texture) => {
      strips[i] = texture;
    }, console.error);
  };
  const loadScreens = async (): Promise<void> => {
    const from = Math.max(
      scenes.findIndex((scene) => scene.classList.contains("is-on")),
      0,
    );
    const order = scenes.map((_, i) => i).sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
    for (const i of order) await loadScreen(i);
    for (const i of order) await loadStrip(i);
  };

  gl.useProgram(shards.handle);
  gl.uniform1i(shards.at("uA"), 0);
  gl.uniform1i(shards.at("uB"), 1);
  gl.uniform1i(shards.at("uRelief"), 2);
  gl.uniform1i(shards.at("uSpots"), 3);
  gl.uniform1i(shards.at("uPaint"), 4);
  gl.uniform1i(shards.at("uStrip"), 5);

  interface Troupe {
    readonly spots: WebGLTexture;
    readonly paint: WebGLTexture;
    readonly tile: number;
  }
  const troupes = new Map<string, Troupe>();
  const troupeOf = (name: FigureName, grid: Pair, back: boolean): Troupe => {
    const key = `${name}-${grid[0]}`;
    const known = troupes.get(key);
    if (known) return known;
    const figure: Figure = buildFigure(name, grid[0], grid[1], back);
    const made: Troupe = {
      spots: dataTexture(gl, 3, grid, figure.spots),
      paint: dataTexture(gl, 4, grid, figure.paint),
      tile: figure.tile,
    };
    troupes.set(key, made);
    return made;
  };
  const flightTo = (i: number): { mode: number; name?: FigureName } => {
    const name = FIGURES[item(scenes, i).id];
    if (name === "planet") return { mode: PLANET };
    if (name) return { mode: FIGURE, name };
    return { mode: i === stack ? GALAXY : BURST };
  };
  void loadScreens();
  tallScreen.addEventListener("change", loadScreens);

  let aspect = 1;
  let plateReset = false;
  let roleTop = -1;
  let measured: Pair = [0, 0];
  let sharpness = MAX_DPR;
  let room: { height: number; y: number }[] = [];
  const probe = root.querySelector<HTMLElement>("[data-sink]");
  let sink = probe?.offsetHeight ?? 0;
  let sinkTo = sink;
  root.style.setProperty("--sink", `${sink}px`);
  const measure = () => {
    const height = canvas.clientHeight;
    roleTop = 1 - ((root.querySelector<HTMLElement>(".role")?.offsetTop ?? height) / height) * 2;
    room = scenes.map((scene, i) => {
      const title = scene.querySelector<HTMLElement>("h1, h2");
      const text = scene.querySelector<HTMLElement>("p");
      const ways = scene.querySelector<HTMLElement>(".ways");
      const free = title?.offsetTop ?? height / 2;
      const from = i === last && text ? text.offsetTop + text.offsetHeight : BAR_BOTTOM;
      const to = i === last && ways ? ways.offsetTop : free;
      const gap = i === last ? MARK_GAP : PHONE_GAP;
      return { height: Math.max(((to - from - 2 * gap) / height) * 2, 0.2), y: 1 - (from + to) / height };
    });
  };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, sharpness);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    aspect = width / height;
    dirty = true;
    if (width !== measured[0] || height !== measured[1]) plateReset = true;
    measured = [width, height];
    measure();
  };
  new ResizeObserver(resize).observe(canvas);
  if (probe) new ResizeObserver(() => (sinkTo = probe.offsetHeight)).observe(probe);
  resize();
  void document.fonts.ready.then(() => {
    plateReset = true;
    resize();
  });

  const boxOf = (i: number): Box => {
    const { ratio } = item(screens, i);
    const free = item(room, i);
    const tall = tallScreen.matches;
    if (i === 0) {
      if (tall) {
        const collar = aspect < NARROW ? (0.725 - roleTop) / 0.53 : Infinity;
        const size = Math.min(3.1 * aspect, 1.9, collar);
        return [0, 0.745 - size * 0.33, size, size];
      }
      const size = Math.min(2.25, aspect * 1.95);
      return [aspect * 0.1, -1.03 + size / 2, size, size];
    }
    if (i === last) {
      const size = tall ? Math.min(free.height, aspect * 1.6) : Math.min(1.36, aspect * 0.8);
      return tall ? [0, free.y, size, size] : [aspect * 0.5, -0.04, size, size];
    }
    if (i === stack) {
      if (tall) {
        const full = aspect * 1.78;
        const width = Math.min(full, free.height * ratio);
        return [(width - full) / 2, free.y, width, width / ratio];
      }
      const width = Math.min(aspect * 1.14, 1.42 * ratio);
      return [aspect * 0.37, 0.02, width, width / ratio];
    }
    if (tall) {
      const outer = phoneRatio(ratio, PHONE_BEZEL);
      const width = Math.min(free.height * outer, aspect * 1.7);
      return [0, free.y, width, width / outer];
    }
    const width = Math.min(aspect * 1.02, 1.45 * ratio);
    return [(i % 2 ? 1 : -1) * aspect * 0.31, 0.05, width, width / ratio];
  };

  const miniOf = (i: number, other: number): Box => {
    const owner = isBare(i) ? other : i;
    if (isBare(i)) {
      const [x] = boxOf(i);
      return [x, 0.12, 0, 0];
    }
    const [x, , width, height] = boxOf(owner);
    const tall = Math.min(1.02, height * 1.12);
    return [
      x + (owner % 2 ? 1 : -1) * width * 0.35,
      -0.19,
      tall * phoneRatio(minis[owner]?.ratio ?? 0.46, MINI_BEZEL),
      tall,
    ];
  };

  const plateIds = new Map<boolean, WebGLTexture>();
  const idsOf = (tall: boolean, list: readonly Plate[]): WebGLTexture => {
    const known = plateIds.get(tall);
    if (known) return known;
    const grid = tall ? TALL_GRID : MAIN_GRID;
    const [columns, rows] = grid;
    const ids = new Float32Array(columns * rows * 4).fill(-1);
    list.forEach((plate, id) => {
      for (let row = Math.round(plate.y * rows); row < Math.round((plate.y + plate.height) * rows); row++)
        for (
          let column = Math.round(plate.x * columns);
          column < Math.round((plate.x + plate.width) * columns);
          column++
        )
          ids[(row * columns + column) * 4] = id;
    });
    const texture = dataTexture(gl, 3, grid, ids);
    plateIds.set(tall, texture);
    return texture;
  };
  function stackAgain(): void {
    const tall = tallScreen.matches;
    const list = plates.get(tall);
    landedAt = 0;
    pile = null;
    dirty = true;
    carrying = false;
    root.style.cursor = "";
    if (!list || item(screens, stack) === empty) return;
    const [x, y, width, height] = boxOf(stack);
    const free = item(room, stack);
    pile = buildPile(
      list,
      width,
      height,
      tall
        ? {
            left: -aspect * 0.97 - x,
            right: aspect * 0.97 - x,
            floor: free.y - free.height / 2 - y,
            ceiling: CEILING - y,
          }
        : { left: -aspect * 0.24 - x, right: aspect * 0.98 - x, floor: -0.96 - y, ceiling: CEILING - y },
    );
    pile.world.gravity.x = tilt.x * TILT_PULL;
  }
  const atStack = () => Math.abs(current - stack) < 0.12;
  const onPile = (x: number, y: number): Pair => {
    const [left, top] = boxOf(stack);
    return [x - left, y - top];
  };
  const scatter = (x: number, y: number, power: number) => {
    if (!pile || !atStack()) return;
    const [px, py] = onPile(x, y);
    for (const body of pile.plates.values()) {
      const dx = body.x - px;
      const dy = body.y - py;
      const far = Math.max(Math.hypot(dx, dy), 0.05);
      const force = power * 2.4 * Math.exp(-far / BLAST_REACH);
      pile.world.kick(body, (dx / far) * force, (dy / far) * force + force * 0.5, (dx > 0 ? -1 : 1) * force * 1.6);
    }
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, live: false, tilted: false, push: 0 };
  const blast = { x: 0, y: 0, at: -Infinity, power: 1 };
  const hold = { on: false, charge: 0 };
  const toWorld = (event: MouseEvent): Pair => [
    ((event.clientX / canvas.clientWidth) * 2 - 1) * aspect,
    1 - (event.clientY / canvas.clientHeight) * 2,
  ];
  const isFree = (event: Event) =>
    !calm.matches &&
    event.target instanceof Element &&
    root.contains(event.target) &&
    !event.target.closest("a, button");
  const explode = (event: MouseEvent, power: number) => {
    [blast.x, blast.y] = toWorld(event);
    blast.power = power;
    blast.at = performance.now();
    scatter(blast.x, blast.y, power);
  };
  addEventListener(
    "pointermove",
    (event) => {
      [pointer.tx, pointer.ty] = toWorld(event);
      pointer.live = true;
      if (!pile || event.pointerType !== "mouse") return;
      const spot = onPile(pointer.tx, pointer.ty);
      pile.world.drag(...spot);
      const over = atStack() && isFree(event) && pile.world.pick(...spot);
      root.style.cursor = carrying ? "grabbing" : over ? "grab" : "";
    },
    { passive: true },
  );
  addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.ctrlKey || !isFree(event)) return;
    const spot = onPile(...toWorld(event));
    const plate = atStack() ? pile?.world.pick(...spot) : undefined;
    if (!plate) {
      hold.on = true;
      return;
    }
    carrying = true;
    root.style.cursor = "grabbing";
    pile?.world.grab(plate, ...spot);
  });
  let carrying = false;
  const letGo = () => {
    if (!carrying) return;
    carrying = false;
    root.style.cursor = "";
    pile?.world.drop();
  };
  addEventListener("pointercancel", letGo);
  addEventListener("pointerup", (event) => {
    letGo();
    if (!hold.on) return;
    hold.on = false;
    explode(event, 1 + hold.charge * 1.5);
  });
  addEventListener("blur", () => {
    hold.on = false;
    letGo();
  });
  addEventListener("click", (event) => {
    if ((event as PointerEvent).pointerType === "touch" && isFree(event)) explode(event, 1.2);
  });

  let scrolledAt = 0;
  let activeAt = performance.now();
  const wake = () => (activeAt = performance.now());
  for (const type of ["scroll", "pointermove", "pointerdown", "touchstart"])
    addEventListener(type, wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  addEventListener("scroll", () => (scrolledAt = performance.now()), { passive: true });
  const progress = () =>
    clamp((scrollY - root.offsetTop) / Math.max(root.offsetHeight - canvas.clientHeight, 1), 0, 1) * last;

  const tilt = { x: 0, y: 0, beta: NaN, gamma: NaN };
  addEventListener("deviceorientation", ({ beta, gamma }) => {
    if (beta === null || gamma === null || calm.matches || !tallScreen.matches) return;
    if (Number.isNaN(tilt.beta)) [tilt.beta, tilt.gamma] = [beta, gamma];
    const x = clamp((gamma - tilt.gamma) / TILT_DEGREES, -1, 1);
    const y = clamp((beta - tilt.beta) / TILT_DEGREES, -1, 1);
    if (Math.hypot(x - tilt.x, y - tilt.y) < TILT_STEP) return;
    [tilt.x, tilt.y] = [x, y];
    pointer.tx = x * aspect * 0.9;
    pointer.ty = 0.35 - y * 0.6;
    pointer.tilted = true;
    if (pile) {
      pile.world.gravity.x = x * TILT_PULL;
      pile.world.stir();
    }
    pointer.live = false;
    wake();
  });

  let current = progress();
  let before = performance.now();
  let born = 0;
  let drift = 0;
  let left = current > 0;
  let teased = 0;
  let shownScene = -1;
  let shownTone = -1;
  const page = document.documentElement.style;

  const drawShadow = (box: Box, turn: Pair, depth: number, alpha: number) => {
    if (alpha <= 0) return;
    gl.uniform4f(shadow.at("uBox"), ...box);
    gl.uniform2f(shadow.at("uRot"), ...turn);
    gl.uniform1f(shadow.at("uDeep"), depth);
    gl.uniform1f(shadow.at("uAlpha"), alpha);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const withShadows = (draw: () => void) => {
    gl.useProgram(shadow.handle);
    gl.uniform1f(shadow.at("uAspect"), aspect);
    gl.depthMask(false);
    draw();
    gl.depthMask(true);
    gl.useProgram(shards.handle);
  };
  const drawSwarm = ({
    boxes,
    turns,
    textures,
    lit,
    depth,
    grid,
    radius,
    bezel,
    satellite,
    figure,
    pair: [a, b],
  }: Swarm) => {
    gl.uniform1f(shards.at("uKid"), satellite ? 1 : 0);
    gl.uniform1f(shards.at("uPush"), satellite || current < 0.2 || atStack() ? 0 : pointer.push * PUSH);
    gl.uniform4f(shards.at("uBoxA"), ...boxes[0]);
    gl.uniform4f(shards.at("uBoxB"), ...boxes[1]);
    gl.uniform2f(shards.at("uRotA"), ...turns[0]);
    gl.uniform2f(shards.at("uRotB"), ...turns[1]);
    gl.uniform2f(shards.at("uFace"), ...lit);
    gl.uniform2f(shards.at("uZ"), ...depth);
    gl.uniform2f(shards.at("uGrid"), ...grid);
    gl.uniform2f(shards.at("uRadius"), ...radius);
    gl.uniform2f(shards.at("uBezel"), ...bezel);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[0].handle);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textures[1].handle);
    if (figure) {
      const { spots, paint, tile } = troupeOf(figure, grid, satellite);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, spots);
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, paint);
      gl.uniform1f(shards.at("uTile"), tile);
      gl.uniform4f(shards.at("uAct"), ...ACTS[figure]);
    }
    const strip = strips[live.scene];
    const onPhone = satellite || tallScreen.matches;
    const side = strip && live.value > 0 && onPhone ? [a, b].indexOf(live.scene) + 1 : 0;
    const pages = Boolean(scenes[live.scene]?.dataset["scroll"]);
    gl.uniform4f(shards.at("uLive"), side, pages ? 1 : 2, pages ? live.value * PAGE_REACH : live.value, 0);
    if (side && strip) {
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, strip.handle);
    }
    const wall = satellite ? 0 : textures[0] === screens[stack] ? 1 : textures[1] === screens[stack] ? 2 : 0;
    const list = plates.get(tallScreen.matches);
    const standing = wall && list ? pile : null;
    gl.uniform1f(shards.at("uWall"), standing ? wall : 0);
    if (standing && list) {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, idsOf(tallScreen.matches, list));
      gl.uniform4fv(shards.at("uMoves"), standing.moves);
      gl.uniform2fv(shards.at("uPivots"), standing.pivots);
    }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, grid[0] * grid[1]);
  };

  const movePointer = (time: number, dt: number, still: boolean) => {
    if (!pointer.live && !pointer.tilted) {
      pointer.tx = still ? -0.5 : Math.sin(time * 0.7) * aspect * 0.42 + aspect * 0.1;
      pointer.ty = still ? 0.4 : 0.25 + Math.cos(time * 0.9) * 0.35;
    }
    const { x, y } = pointer;
    const follow = 1 - Math.exp(-dt * 9);
    pointer.x += (pointer.tx - x) * follow;
    pointer.y += (pointer.ty - y) * follow;
    const speed = Math.hypot(pointer.x - x, pointer.y - y) / Math.max(dt, 0.001);
    const push = still || !pointer.live ? 0 : clamp(speed * 0.55, 0, 1);
    pointer.push += (push - pointer.push) * (1 - Math.exp(-dt * (speed > 1 ? 9 : 2.6)));
    hold.charge += ((hold.on ? 1 : 0) - hold.charge) * (1 - Math.exp(-dt * (hold.on ? 2.2 : 11)));
  };

  const paintPage = (index: number, travel: number, target: Box, still: boolean) => {
    const spread = clamp((travel - 0.16) / 0.42, 0, 1);
    const near = index + (still ? Number(travel >= 0.5) : Number(spread > 0.5));
    if (shownScene !== index) {
      shownScene = index;
      page.setProperty("--now", item(tones, index).bg);
      page.setProperty("--next", item(tones, index + 1).bg);
      void loadScreen(index);
      void loadScreen(index + 1);
    }
    const reach = Math.hypot(aspect, 1) * canvas.clientHeight * 0.95;
    const from = ((target[0] / aspect) * 0.5 + 0.5) * 100;
    if (still) wipe.style.clipPath = travel < 0.5 ? "circle(0)" : "none";
    else if (spread <= 0) wipe.style.clipPath = "circle(0)";
    else if (spread >= 1) wipe.style.clipPath = "none";
    else wipe.style.clipPath = `circle(${smooth(spread) * reach}px at ${from}% 55%)`;
    if (shownTone !== near) {
      shownTone = near;
      page.setProperty("--page", item(tones, near).bg);
      root.style.setProperty("--scene-bg", item(tones, near).bg);
      root.style.setProperty("--scene-ink", item(tones, near).ink);
      paintIcon(near === 0 || near === stack ? null : item(tones, near));
    }
    scenes.forEach((scene, i) => {
      const offset = current - i;
      const shown = clamp(1 - (Math.abs(offset) - 0.13) / 0.13, 0, 1);
      scene.style.opacity = String(shown);
      scene.classList.toggle("is-on", shown > 0.5);
      scene.style.transform = still || shown === 0 ? "none" : `translateY(${-offset * 120}px)`;
      if (i && !still && shown > 0) scene.style.setProperty("--off", String((1 - shown) ** 1.5));
    });
  };

  const teaseAt = (now: number): number => {
    const since = now - born - INTRO_MS - TEASE_DELAY_MS;
    if (since < 0 || since > TEASE_EVERY_MS * TEASE_TIMES) return 0;
    const t = (since % TEASE_EVERY_MS) / TEASE_MS;
    return t < 1 ? TEASE_PEAK * Math.sin(Math.PI * t) ** 2 : 0;
  };

  const pace = { total: 0, frames: 0, slow: 0 };
  const lighten = () => {
    const dpr = Math.min(devicePixelRatio || 1, sharpness);
    if (dpr <= MIN_DPR) {
      document.documentElement.classList.add("is-light");
      return;
    }
    sharpness = Math.max(MIN_DPR, dpr - 0.5);
    resize();
  };
  const watchPace = (span: number) => {
    if (span > GAP_MS) {
      pace.total = pace.frames = 0;
      return;
    }
    pace.total += span;
    pace.frames += 1;
    if (pace.frames < SLOW_SAMPLE) return;
    pace.slow = pace.total / pace.frames > SLOW_MS ? pace.slow + 1 : 0;
    pace.total = pace.frames = 0;
    if (pace.slow < SLOW_STREAK) return;
    pace.slow = 0;
    lighten();
  };

  const frame = (now: number) => {
    if (stopped) return;
    if (!born) {
      born = before = now;
      wake();
    }
    const span = now - before;
    const dt = Math.min(0.1, span / 1000);
    before = now;
    const time = now / 1000;
    const still = calm.matches;

    const raw = progress();
    const resting = now - scrolledAt > SETTLE_MS;
    const wanted = resting ? Math.round(raw) : raw;
    const gap = wanted - current;
    current = Math.abs(gap) < 0.0005 ? wanted : current + gap * (still ? 1 : 1 - Math.exp(-dt * (resting ? 3.2 : 7)));
    left ||= current > 0;
    const wasTeased = teased;
    if (still) teased = 0;
    else if (left) teased = teased < 0.001 ? 0 : teased * Math.exp(-dt * TEASE_FADE);
    else teased = teaseAt(now);
    if (teased !== wasTeased) dirty = true;
    const { x, y } = pointer;
    if (now - activeAt < IDLE_MS) drift += dt;
    movePointer(drift, dt, still);

    if (sink !== sinkTo) {
      const step = (sinkTo - sink) * (still ? 1 : 1 - Math.exp(-dt * SINK_SPEED));
      sink = Math.abs(sinkTo - sink - step) < 0.5 ? sinkTo : sink + step;
      root.style.setProperty("--sink", `${sink}px`);
      measure();
      dirty = true;
      plateReset ||= sink === sinkTo;
    }

    if (plateReset || (pile && Math.abs(current - stack) >= 1 && landedAt)) {
      plateReset = false;
      stackAgain();
    }
    if (pile && atStack()) {
      landedAt ||= now;
      const first = [...pile.plates].find(([id]) => plates.get(tallScreen.matches)?.[id]?.text === FIRST_TO_FALL)?.[1];
      if (first && !first.free && !still && gap === 0 && now - landedAt > FALL_DELAY_MS)
        pile.world.kick(first, 0.12, 0, -1.4);
      if (pile.world.active) {
        pile.world.advance(dt);
        pile.sync();
        dirty = true;
      }
    }

    const nearest = Math.round(current);
    const away = Math.abs(current - live.scene);
    if (away >= 1 || (nearest !== live.scene && live.value === 0)) {
      live.scene = nearest;
      live.since = now;
      live.value = 0;
    }
    if (!still && strips[live.scene] && away < 0.1) {
      if (live.value === 0 && now - activeAt > IDLE_MS) live.since = now;
      const seconds = (now - live.since) / 1000;
      const value = scenes[live.scene]?.dataset["scroll"] ? pageAt(seconds) : pingAt(seconds);
      if (value !== live.value) dirty = true;
      live.value = value;
    } else live.since = live.value === 0 ? now : live.since + span;

    const quiet =
      gap === 0 &&
      now - born > INTRO_MS &&
      now - blast.at > BLAST_MS &&
      hold.charge < 0.002 &&
      pointer.push < 0.002 &&
      Math.hypot(pointer.x - x, pointer.y - y) < 0.0002;
    if (quiet && !dirty) {
      requestAnimationFrame(frame);
      return;
    }
    dirty = false;
    if (now - born > INTRO_MS) watchPace(span);

    const index = clamp(Math.floor(current), 0, last - 1);
    const travel = clamp((current - index - 0.18) / 0.64, 0, 1);
    const intro = clamp((now - born) / INTRO_MS, 0, 1);
    const arriving = intro < 1 && current < 0.2 && !still;
    const a = arriving ? 0 : index;
    const b = arriving ? 0 : index + 1;
    let flight = still ? Number(travel >= 0.5) : travel;
    if (arriving) flight = 0.42 + 0.58 * (1 - (1 - intro) ** 2.4);
    else if (index === 0) flight = Math.max(flight, teased);

    const turnOf = (i: number): Pair => {
      if (i === stack) return [0, 0];
      if (i === 0) return [pointer.x * 0.05, -pointer.y * 0.03];
      if (i === last && !tallScreen.matches) return [pointer.x * 0.16 - 0.3, -pointer.y * 0.07];
      if (tallScreen.matches) return [pointer.x * 0.2, -0.05];
      return [(i % 2 ? -0.3 : 0.3) + pointer.x * 0.09, -pointer.y * 0.07 + 0.03];
    };
    const litOf = (i: number) => {
      if (i === 0) return clamp((current - 0.15) * 2.4, 0, 1) * 0.8;
      return UNLIT;
    };
    const boxes: [Box, Box] = [boxOf(a), boxOf(b)];
    const turns: [Pair, Pair] = [turnOf(a), turnOf(b)];
    const leaving = 1 - clamp(flight / 0.2, 0, 1);
    const landing = clamp((flight - 0.86) / 0.14, 0, 1);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    withShadows(() => {
      if (!isBare(a)) drawShadow(boxes[0], turns[0], -0.12, 0.34 * leaving);
      if (!isBare(b)) drawShadow(boxes[1], turns[1], -0.12, 0.34 * landing);
    });

    const age = (now - blast.at) / 1000;
    gl.uniform1f(shards.at("uAspect"), aspect);
    gl.uniform1f(shards.at("uT"), flight);
    gl.uniform1f(shards.at("uAmp"), still ? 0 : 1);
    gl.uniform1f(shards.at("uTime"), time);
    const { mode, name: figure } = a === b ? { mode: BURST } : flightTo(b);
    gl.uniform1f(shards.at("uMode"), mode);
    gl.uniform1f(shards.at("uForm"), 1 - clamp(teased / TEASE_PEAK, 0, 1));
    gl.uniform1f(shards.at("uHold"), hold.charge < 0.002 ? 0 : hold.charge);
    gl.uniform2f(shards.at("uPointer"), pointer.x, pointer.y);
    gl.uniform4f(shards.at("uHit"), blast.x, blast.y, clamp(age, 0, 9), age < BLAST_MS / 1000 ? blast.power : 0);
    gl.uniform3f(shards.at("uLight"), pointer.x, pointer.y, 1.1);
    gl.uniform1f(shards.at("uGloss"), Number(b !== last));
    gl.uniform1f(shards.at("uPower"), still ? 1 : clamp((now - born) / LIGHT_MS, 0, 1));

    const framed = (value: number): Pair => [isBare(a) ? 0 : value, isBare(b) ? 0 : value];
    drawSwarm({
      boxes,
      turns,
      textures: [item(screens, a), item(screens, b)],
      lit: [litOf(a), litOf(b)],
      depth: [0, 0],
      grid: tallScreen.matches ? TALL_GRID : MAIN_GRID,
      radius: framed(tallScreen.matches ? 0.078 : 0.04),
      bezel: framed(tallScreen.matches ? PHONE_BEZEL : 0),
      satellite: false,
      pair: [a, b],
      figure,
    });

    const miniA = minis[a] ?? minis[b];
    const miniB = minis[b] ?? minis[a];
    const ready = (isBare(a) || minis[a]) && (isBare(b) || minis[b]);
    if (!tallScreen.matches && a !== b && ready && miniA && miniB) {
      const small: [Box, Box] = [miniOf(a, b), miniOf(b, a)];
      const liftOf = (i: number, side: 0 | 1): number =>
        isBare(i) ? -0.1 : MINI_LIFT - Math.sin(turns[side][0]) * (small[side][0] - boxes[side][0]);
      const depth: Pair = [liftOf(a, 0), liftOf(b, 1)];
      if (flight === 0 || flight === 1) gl.clear(gl.DEPTH_BUFFER_BIT);
      withShadows(() => {
        if (!isBare(a)) drawShadow(small[0], turns[0], depth[0] - 0.12, 0.3 * leaving);
        if (!isBare(b)) drawShadow(small[1], turns[1], depth[1] - 0.12, 0.3 * landing);
      });
      drawSwarm({
        boxes: small,
        turns,
        textures: [miniA, miniB],
        lit: [UNLIT, UNLIT],
        depth,
        grid: MINI_GRID,
        radius: [0.08, 0.08],
        bezel: [MINI_BEZEL, MINI_BEZEL],
        satellite: true,
        pair: [a, b],
        figure,
      });
    }

    paintPage(index, travel, boxes[1], still);
    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
}
