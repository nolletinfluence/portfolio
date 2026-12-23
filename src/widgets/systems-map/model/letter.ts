import { RETURN_PATH, ROUTE, type NodeId } from "@entities/system-node";
import { clamp, prefersReducedMotion } from "@shared/lib";

type Point = readonly [x: number, y: number];

const HOP_MS = 760;
const DWELL_MS = 1250;
const SAMPLES = 28;
const EDGE = 8;
const SVG_NS = "http://www.w3.org/2000/svg";

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function initLetter(root: HTMLElement, visit: (id: NodeId) => void): void {
  const form = root.querySelector<HTMLFormElement>("[data-letter-form]");
  const input = form?.querySelector<HTMLInputElement>("input");
  const status = root.querySelector<HTMLElement>("[data-letter-status]");
  const forward = root.querySelector<HTMLAnchorElement>("[data-letter-forward]");
  const steps = root.querySelector<HTMLScriptElement>("script[data-letter-steps]");
  const map = root.querySelector<HTMLElement>(".map");
  const svg = map?.querySelector<SVGSVGElement>("svg");
  const back = svg?.querySelector<SVGPathElement>("[data-return]");
  if (!form || !input || !status || !forward || !steps || !map || !svg || !back) return;

  const lines = JSON.parse(steps.textContent ?? "[]") as string[];
  const telegram = forward.href;
  const panel = root.querySelector<HTMLElement>("[data-body-wrap]");
  let following = true;
  let run = 0;
  let letters: HTMLElement[] = [];

  const makeLetter = (text: string) => {
    const letter = document.createElement("div");
    letter.className = "letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = text;
    root.append(letter);
    letters.push(letter);
    return letter;
  };
  const clear = () => {
    for (const letter of letters) letter.remove();
    letters = [];
    root.classList.remove("is-sending", "is-returning");
    panel?.setAttribute("aria-live", "polite");
  };

  const toRoot = (x: number, y: number): Point => {
    const box = root.getBoundingClientRect();
    return [x - box.left - root.clientLeft, y - box.top - root.clientTop];
  };
  const isMap = () => map.offsetParent !== null;
  const centre = (id: NodeId): Point => {
    const target = isMap()
      ? svg.querySelector(`.node[data-id="${id}"] .box`)
      : root.querySelector(`[data-chip="${id}"]`);
    const box = target?.getBoundingClientRect();
    return box ? toRoot(box.left + box.width / 2, box.top + 6) : [0, 0];
  };
  const along = (d: string, backwards: boolean): Point[] => {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    const matrix = svg.getScreenCTM();
    if (!matrix) return [];
    const length = path.getTotalLength();
    return Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const at = (backwards ? 1 - i / SAMPLES : i / SAMPLES) * length;
      const point = path.getPointAtLength(at).matrixTransform(matrix);
      return toRoot(point.x, point.y);
    });
  };
  const trail = (from: NodeId, to: NodeId): Point[] => {
    const ends: [Point, Point] = [centre(from), centre(to)];
    if (!isMap()) return ends;
    if (from === "redis") return [ends[0], ...along(RETURN_PATH, false), ends[1]];
    const direct = svg.querySelector(`.edge[data-a="${from}"][data-b="${to}"]`)?.getAttribute("d");
    const reverse = svg.querySelector(`.edge[data-a="${to}"][data-b="${from}"]`)?.getAttribute("d");
    const d = direct ?? reverse;
    return d ? [ends[0], ...along(d, !direct), ends[1]] : ends;
  };
  const place = (letter: HTMLElement, [x, y]: Point, scale = 1) => {
    const half = letter.offsetWidth / 2 + EDGE;
    const inside = clamp(x, half, Math.max(root.clientWidth - half, half));
    return `translate(${inside}px, ${y}px) translate(-50%, -100%) scale(${scale})`;
  };

  const fly = async (letter: HTMLElement, from: NodeId, to: NodeId, slow = 1) => {
    const points = trail(from, to);
    const end = points.at(-1);
    if (!end) return;
    letter.style.transform = place(letter, end);
    if (prefersReducedMotion()) return;
    await letter.animate(
      points.map((point, i) => ({ transform: place(letter, point, i === 0 || i === points.length - 1 ? 1 : 0.86) })),
      { duration: HOP_MS * slow, easing: "cubic-bezier(0.45, 0, 0.2, 1)" },
    ).finished;
  };

  const send = async (text: string) => {
    const mine = ++run;
    const alive = () => mine === run && root.isConnected;
    clear();
    forward.hidden = true;
    following = true;
    root.classList.add("is-sending");
    const letter = makeLetter(text);
    letter.style.transform = place(letter, centre("app"));

    for (const [i, stop] of ROUTE.entries()) {
      const before = ROUTE[i - 1]?.at;
      if (before) {
        const returning = before === "redis";
        root.classList.toggle("is-returning", returning);
        const flights = [fly(letter, before, stop.at, returning ? 1.8 : 1)];
        if (stop.also) {
          const copy = makeLetter(text);
          flights.push(fly(copy, before, stop.also).then(() => copy.classList.add("is-stored")));
        }
        await Promise.all(flights);
        if (!alive()) return;
      }
      if (following) visit(stop.at);
      status.textContent = lines[i] ?? "";
      if (i < ROUTE.length - 1) await pause(DWELL_MS);
      if (!alive()) return;
    }

    root.classList.remove("is-returning");
    letter.classList.add("is-delivered");
    panel?.setAttribute("aria-live", "polite");
    forward.href = `${telegram}?text=${encodeURIComponent(text)}`;
    forward.hidden = false;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (matchMedia("(pointer: coarse)").matches) input.blur();
    void send(input.value.trim() || input.placeholder);
  });
  root.addEventListener(
    "click",
    ({ target }) => {
      if (target instanceof Element && target.closest(".node, [data-chip], [data-go], [data-step]")) following = false;
    },
    { capture: true },
  );
  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    if (!letters.length) return;
    run++;
    clear();
    status.textContent = status.dataset["idle"] ?? "";
  });
}
