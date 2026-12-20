import { clamp, onScrollFrame, prefersReducedMotion } from "@shared/lib";
import type { Scene } from "./scenes";

const LAPTOP_W = 1900;
const LAPTOP_W_NARROW = 1340;
const LAPTOP_H = 1180;
const CLOSED = { tilt: -64, lid: -89, k: 0.9, lift: -460 };
const OPEN = { tilt: -14, lid: 6, k: 1, lift: 0 };
const TERM_LINES = 5;

const ease = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

export function initWorkbench(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  const code = root.querySelector<HTMLElement>("[data-code]");
  const term = root.querySelector<HTMLElement>("[data-term]");
  const data = root.querySelector<HTMLScriptElement>("[data-scenes]");
  if (!stage || !code || !term || !data) return;

  const scenes = JSON.parse(data.textContent ?? "[]") as Scene[];
  const files = [...root.querySelectorAll<HTMLElement>("[data-file]")];
  const field = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`);
  const title = field("title");
  const tab = field("tab");
  const pos = field("pos");
  const lang = field("lang");

  let fit = 1;
  const measure = () => {
    const width = stage.clientWidth < stage.clientHeight ? LAPTOP_W_NARROW : LAPTOP_W;
    fit = Math.min((stage.clientWidth * 0.94) / width, (stage.clientHeight * 0.9) / LAPTOP_H);
  };

  const pose = (open: number, yaw: number) => {
    const t = ease(open);
    root.style.setProperty("--k", (fit * lerp(CLOSED.k, OPEN.k, t)).toFixed(4));
    root.style.setProperty("--tilt", `${lerp(CLOSED.tilt, OPEN.tilt, t).toFixed(2)}deg`);
    root.style.setProperty("--lid", `${lerp(CLOSED.lid, OPEN.lid, clamp(t * 1.15, 0, 1)).toFixed(2)}deg`);
    root.style.setProperty("--lift", `${(lerp(CLOSED.lift, OPEN.lift, t) * fit).toFixed(1)}px`);
    root.style.setProperty("--yaw", `${yaw.toFixed(2)}deg`);
  };

  if (prefersReducedMotion()) {
    const update = () => {
      measure();
      pose(1, 0);
    };
    update();
    addEventListener("resize", update, { passive: true });
    return;
  }

  root.classList.add("is-live");

  let open = 0;
  let yaw = 0;
  let yawTarget = 0;
  let inView = false;
  let running = false;
  let wake: (() => void) | null = null;

  const setRunning = () => {
    running = inView && root.classList.contains("is-on");
    if (running && wake) {
      const resume = wake;
      wake = null;
      resume();
    }
  };

  const tick = async (ms: number) => {
    await sleep(ms);
    while (!running) await new Promise<void>((resolve) => (wake = resolve));
  };

  let range = 1;
  let top = 0;
  onScrollFrame({
    read: () => {
      measure();
      const rect = root.getBoundingClientRect();
      range = Math.max(1, root.offsetHeight - stage.offsetHeight);
      top = rect.top;
    },
    write: () => {
      const lead = innerHeight * 0.15;
      const progress = clamp((lead - top) / (range + lead), 0, 1);
      open = clamp(progress / 0.55, 0, 1);
      pose(open, yaw);
      const on = open > 0.92;
      if (on !== root.classList.contains("is-on")) {
        root.classList.toggle("is-on", on);
        setRunning();
      }
    },
  });

  new IntersectionObserver(([entry]) => {
    inView = Boolean(entry?.isIntersecting);
    setRunning();
  }).observe(stage);

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let frame = 0;
    const follow = () => {
      yaw += (yawTarget - yaw) * 0.08;
      pose(open, yaw);
      frame = Math.abs(yawTarget - yaw) > 0.01 ? requestAnimationFrame(follow) : 0;
    };
    stage.addEventListener("pointermove", (event) => {
      const box = stage.getBoundingClientRect();
      yawTarget = ((event.clientX - box.left) / box.width - 0.5) * 8 * ease(open);
      if (!frame) frame = requestAnimationFrame(follow);
    });
    stage.addEventListener("pointerleave", () => {
      yawTarget = 0;
      if (!frame) frame = requestAnimationFrame(follow);
    });
  }

  const caret = el("span", "caret");
  let row = 0;
  let col = 0;
  const report = () => {
    if (pos) pos.textContent = `Ln ${row + 1}, Col ${col + 1}`;
  };

  const pushTerm = (node: HTMLElement) => {
    term.append(node);
    while (term.childElementCount > TERM_LINES) term.firstElementChild?.remove();
  };

  const typeScene = async (scene: Scene, index: number) => {
    files.forEach((file, i) => file.classList.toggle("is-on", i === index));
    if (title) title.textContent = `${scene.file} — ${scene.project}`;
    if (tab) tab.textContent = scene.file;
    if (lang) lang.textContent = scene.lang;
    code.replaceChildren();

    for (const [r, line] of scene.lines.entries()) {
      row = r;
      col = 0;
      code.querySelector(".is-cur")?.classList.remove("is-cur");
      const ln = el("div", "ln is-cur");
      const src = el("span", "src");
      ln.append(el("span", "no", String(r + 1)), src);
      code.append(ln);
      src.append(caret);
      for (const [kind, text] of line) {
        const span = el("span", kind);
        src.insertBefore(span, caret);
        if (!text.trim()) {
          span.textContent = text;
          col += text.length;
          continue;
        }
        for (const ch of text) {
          span.textContent += ch;
          col += 1;
          report();
          await tick(16 + Math.random() * 34);
        }
      }
      report();
      await tick(line.length ? 140 : 60);
    }
  };

  const runTerm = async (scene: Scene) => {
    for (const [kind, text] of scene.term) {
      const line = el("p", `t-${kind}`);
      pushTerm(line);
      if (kind === "cmd") {
        line.append(caret);
        for (const ch of text) {
          line.insertBefore(document.createTextNode(ch), caret);
          await tick(24 + Math.random() * 30);
        }
        caret.remove();
        await tick(520);
      } else {
        line.textContent = text;
        await tick(kind === "ok" ? 900 : 620);
      }
    }
  };

  const play = async () => {
    await tick(300);
    term.replaceChildren();
    for (;;) {
      for (const [index, scene] of scenes.entries()) {
        await typeScene(scene, index);
        await tick(400);
        await runTerm(scene);
        await tick(1400);
      }
      term.replaceChildren();
    }
  };

  void play();
}
