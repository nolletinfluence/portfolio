import { TOUR, type NodeId } from "@entities/system-node";
import { forceReflow, observeHold, onceInView, prefersReducedMotion } from "@shared/lib";

interface NodeInfo {
  kicker: string;
  heading: string;
  body: string;
  tags: string[];
  title: string;
}

const TOUR_MS = 5200;

export function initExplorer(root: HTMLElement): ((id: NodeId) => void) | undefined {
  const svg = root.querySelector<SVGSVGElement>("svg");
  const map = root.querySelector<HTMLElement>(".map");
  const data = root.querySelector<HTMLScriptElement>("script[data-nodes]");
  const panel = root.querySelector<HTMLElement>("[data-panel]");
  const live = root.querySelector<HTMLElement>("[data-body-wrap]");
  if (!svg || !map || !data || !panel) return undefined;

  const info = JSON.parse(data.textContent ?? "{}") as Record<string, NodeInfo>;
  const nodes = [...svg.querySelectorAll<SVGGElement>(".node")];
  const chips = [...root.querySelectorAll<HTMLButtonElement>("[data-chip]")];
  const layers = root.querySelector<HTMLElement>(".layers");
  const order = nodes.map((n) => n.dataset["id"] ?? "");
  const wired = [...svg.querySelectorAll<SVGElement>("[data-a][data-b]")];
  const links = [...new Set(wired.map((el) => `${el.dataset["a"]}>${el.dataset["b"]}`))].map((pair) => {
    const [a = "", b = ""] = pair.split(">");
    return { a, b };
  });
  const field = <T extends HTMLElement>(sel: string) => panel.querySelector<T>(sel);
  const fields = {
    count: field("[data-count]"),
    kicker: field("[data-kicker]"),
    heading: field("[data-heading]"),
    body: field("[data-body]"),
    tags: field("[data-tags]"),
    from: field("[data-links='from']"),
    to: field("[data-links='to']"),
  };
  const reduced = prefersReducedMotion();
  if (reduced) svg.pauseAnimations();

  const walk = (start: string, dir: "up" | "down") => {
    const seen = new Set<string>();
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const id = queue[head];
      if (id === undefined) break;
      for (const l of links) {
        const next = dir === "down" ? (l.a === id ? l.b : null) : l.b === id ? l.a : null;
        if (next && !seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    return seen;
  };

  const paint = (id: string) => {
    const up = walk(id, "up").add(id);
    const down = walk(id, "down").add(id);
    for (const node of nodes) {
      const nid = node.dataset["id"] ?? "";
      node.classList.toggle("lit", up.has(nid) || down.has(nid));
    }
    for (const chip of chips) {
      const nid = chip.dataset["chip"] ?? "";
      chip.classList.toggle("lit", up.has(nid) || down.has(nid));
    }
    for (const el of wired) {
      const a = el.dataset["a"] ?? "";
      const b = el.dataset["b"] ?? "";
      el.classList.toggle("lit", (up.has(a) && up.has(b)) || (down.has(a) && down.has(b)));
      if (el.classList.contains("edge")) el.classList.toggle("on", a === id || b === id);
    }
  };

  const hops = (target: HTMLElement | null, ids: string[]) => {
    if (!target) return;
    target.hidden = ids.length === 0;
    target.querySelector("[data-list]")?.replaceChildren(
      ...ids.map((nid) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "hop";
        button.dataset["go"] = nid;
        button.textContent = info[nid]?.title ?? nid;
        return button;
      }),
    );
  };

  let current = nodes.find((n) => n.classList.contains("on"))?.dataset["id"] ?? order[0] ?? "";

  const select = (id: string) => {
    const entry = info[id];
    if (!entry) return;
    current = id;
    for (const node of nodes) {
      const on = node.dataset["id"] === id;
      node.classList.toggle("on", on);
      node.setAttribute("aria-pressed", String(on));
      node.tabIndex = on ? 0 : -1;
    }
    for (const chip of chips) {
      const on = chip.dataset["chip"] === id;
      chip.classList.toggle("on", on);
      chip.setAttribute("aria-pressed", String(on));
    }
    paint(id);
    const i = order.indexOf(id);
    if (fields.count) {
      fields.count.textContent = `${i + 1} / ${order.length}`;
    }
    if (fields.kicker) fields.kicker.textContent = entry.kicker;
    if (fields.heading) fields.heading.textContent = entry.heading;
    if (fields.body) fields.body.textContent = entry.body;
    if (fields.tags) {
      fields.tags.replaceChildren(
        ...entry.tags.map((tag) => Object.assign(document.createElement("li"), { textContent: tag })),
      );
    }
    hops(
      fields.from,
      links.filter((l) => l.b === id).map((l) => l.a),
    );
    hops(
      fields.to,
      links.filter((l) => l.a === id).map((l) => l.b),
    );
    panel.classList.remove("swap");
    forceReflow(panel);
    panel.classList.add("swap");
  };

  let touring = !reduced;
  let held = false;
  let timer = 0;
  const stopTour = () => {
    touring = false;
    window.clearInterval(timer);
    live?.setAttribute("aria-live", "polite");
  };
  const step = (by: number) => {
    const i = order.indexOf(current);
    const next = order[(i + by + order.length) % order.length];
    if (next) select(next);
  };

  let hovered = "";
  nodes.forEach((node, index) => {
    const id = node.dataset["id"] ?? "";
    node.addEventListener("click", () => {
      stopTour();
      select(id);
    });
    node.addEventListener("pointerenter", () => {
      hovered = id;
      paint(id);
    });
    node.addEventListener("pointerleave", () => {
      if (hovered === id) paint(current);
      hovered = "";
    });
    node.addEventListener("keydown", (event) => {
      const by =
        event.key === "ArrowDown" || event.key === "ArrowRight"
          ? 1
          : event.key === "ArrowUp" || event.key === "ArrowLeft"
            ? -1
            : 0;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        stopTour();
        select(id);
      } else if (by) {
        event.preventDefault();
        stopTour();
        const next = nodes[(index + by + nodes.length) % nodes.length];
        if (!next) return;
        select(next.dataset["id"] ?? "");
        next.focus();
      }
    });
  });

  for (const chip of chips) {
    chip.addEventListener("click", () => {
      stopTour();
      select(chip.dataset["chip"] ?? "");
    });
  }

  panel.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const go = target.closest<HTMLElement>("[data-go]");
    const by = target.closest<HTMLElement>("[data-step]");
    if (go?.dataset["go"]) {
      stopTour();
      select(go.dataset["go"]);
    } else if (by) {
      stopTour();
      step(Number(by.dataset["step"]));
    }
  });
  root.addEventListener("focusin", stopTour);
  observeHold(root, (value) => {
    held = value;
  });

  paint(current);

  if (!touring) live?.setAttribute("aria-live", "polite");
  if (touring) {
    onceInView(
      layers ? [map, layers] : [map],
      () => {
        let at = TOUR.findIndex((id) => id === current);
        timer = window.setInterval(() => {
          if (!touring || document.hidden || held) return;
          at = (at + 1) % TOUR.length;
          const next = TOUR[at];
          if (next) select(next);
        }, TOUR_MS);
      },
      0.4,
    );
  }

  return (id) => {
    stopTour();
    live?.setAttribute("aria-live", "off");
    select(id);
  };
}
