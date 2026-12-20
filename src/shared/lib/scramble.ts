import { onceInView, prefersReducedMotion } from "./motion";

const BASE_MS = 420;
const PER_CHAR_MS = 22;
const MAX_MS = 1100;

const SETS: ReadonlyArray<readonly [RegExp, string]> = [
  [/[A-Z]/, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
  [/[a-z]/, "abcdefghijklmnopqrstuvwxyz"],
  [/[А-ЯЁ]/, "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ"],
  [/[а-яё]/, "абвгдежзиклмнопрстуфхцчшэюя"],
  [/\d/, "0123456789"],
];
const SYMBOLS = "/<>_-=+*#";
const SWAP_MS = 45;
const runs = new WeakMap<Element, number>();

const glyphFor = (char: string): string => {
  const set = SETS.find(([re]) => re.test(char))?.[1] ?? SYMBOLS;
  return set[Math.floor(Math.random() * set.length)] ?? char;
};

const escape = (char: string): string =>
  char === "&" ? "&amp;" : char === "<" ? "&lt;" : char === ">" ? "&gt;" : char;

interface Target {
  visual: Element;
  reader: HTMLElement | null;
}

function prepare(el: HTMLElement | SVGElement): Target {
  const text = el.dataset["text"] ?? el.textContent?.trim() ?? "";
  el.dataset["text"] = text;
  if (el instanceof SVGElement || el.getAttribute("aria-hidden") === "true") return { visual: el, reader: null };
  let reader = el.querySelector<HTMLElement>(":scope > .visually-hidden");
  let visual = el.querySelector<HTMLElement>(":scope > [data-scramble-visual]");
  if (!reader || !visual) {
    reader = document.createElement("span");
    reader.className = "visually-hidden";
    reader.textContent = text;
    visual = document.createElement("span");
    visual.dataset["scrambleVisual"] = "";
    visual.setAttribute("aria-hidden", "true");
    visual.textContent = text;
    el.replaceChildren(reader, visual);
  }
  return { visual, reader };
}

function render(target: Target, out: string, html: string): void {
  if (target.visual instanceof SVGElement) target.visual.textContent = out;
  else target.visual.innerHTML = html;
}

export function scrambleTo(el: HTMLElement | SVGElement, text?: string): void {
  const target = prepare(el);
  const final = text ?? el.dataset["text"] ?? "";
  el.dataset["text"] = final;
  if (target.reader) target.reader.textContent = final;
  const run = (runs.get(el) ?? 0) + 1;
  runs.set(el, run);
  if (prefersReducedMotion()) {
    target.visual.textContent = final;
    return;
  }
  const chars = [...final];
  const duration = Math.min(MAX_MS, BASE_MS + chars.length * PER_CHAR_MS);
  const resolveAt = chars.map((_, i) => ((i / Math.max(chars.length, 1)) * 0.55 + Math.random() * 0.45) * duration);
  const shown = chars.map((c) => (c.trim() ? glyphFor(c) : c));
  let lastSwap = 0;
  const start = performance.now();
  const frame = (now: number) => {
    if (runs.get(el) !== run) return;
    const t = now - start;
    const swap = now - lastSwap >= SWAP_MS;
    if (swap) lastSwap = now;
    let out = "";
    let html = "";
    let done = true;
    chars.forEach((char, i) => {
      if (t >= (resolveAt[i] ?? 0) || !char.trim()) {
        out += char;
        html += escape(char);
        return;
      }
      done = false;
      if (swap) shown[i] = glyphFor(char);
      const g = shown[i] ?? char;
      out += g;
      html += `<span class="scr-c">${escape(g)}</span>`;
    });
    render(target, out, html);
    if (!done) requestAnimationFrame(frame);
    else target.visual.textContent = final;
  };
  requestAnimationFrame(frame);
}

export function initScramble(root: ParentNode = document): void {
  const items = [...root.querySelectorAll<HTMLElement>("[data-scramble]")];
  for (const el of items) prepare(el);
  if (prefersReducedMotion()) return;
  onceInView(items, (el) => scrambleTo(el as HTMLElement), 0.6);
  for (const el of items) {
    if (el.dataset["scramble"] !== "hover") continue;
    const host = el.closest<HTMLElement>("a, button, article") ?? el;
    let armed = true;
    const replay = () => {
      if (!armed) return;
      armed = false;
      scrambleTo(el);
    };
    host.addEventListener("pointerenter", replay);
    host.addEventListener("focusin", replay);
    host.addEventListener("pointerleave", () => (armed = true));
    host.addEventListener("focusout", () => (armed = true));
  }
}
