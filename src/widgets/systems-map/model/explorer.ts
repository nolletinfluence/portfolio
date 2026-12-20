import { prefersReducedMotion } from "@shared/lib";

interface NodeInfo {
  kicker: string;
  heading: string;
  body: string;
  tags: string[];
}

export function mountExplorer(root: HTMLElement): void {
  const svg = root.querySelector<SVGSVGElement>("svg");
  const data = root.querySelector<HTMLScriptElement>("script[data-nodes]");
  const panel = root.querySelector<HTMLElement>("[data-panel]");
  if (!svg || !data || !panel) return;

  const info = JSON.parse(data.textContent ?? "{}") as Record<string, NodeInfo>;
  const nodes = [...svg.querySelectorAll<SVGGElement>(".node")];
  const edges = [...svg.querySelectorAll<SVGPathElement>(".edge")];
  const fields = {
    kicker: panel.querySelector<HTMLElement>("[data-kicker]"),
    heading: panel.querySelector<HTMLElement>("[data-heading]"),
    body: panel.querySelector<HTMLElement>("[data-body]"),
    tags: panel.querySelector<HTMLElement>("[data-tags]"),
  };

  if (prefersReducedMotion()) svg.pauseAnimations();

  const select = (id: string) => {
    const entry = info[id];
    if (!entry) return;
    for (const node of nodes) {
      const on = node.dataset["id"] === id;
      node.classList.toggle("on", on);
      node.setAttribute("aria-pressed", String(on));
      node.tabIndex = on ? 0 : -1;
    }
    for (const edge of edges) {
      edge.classList.toggle("on", edge.dataset["a"] === id || edge.dataset["b"] === id);
    }
    if (fields.kicker) fields.kicker.textContent = entry.kicker;
    if (fields.heading) fields.heading.textContent = entry.heading;
    if (fields.body) fields.body.textContent = entry.body;
    if (fields.tags) {
      fields.tags.replaceChildren(
        ...entry.tags.map((tag) => Object.assign(document.createElement("li"), { textContent: tag })),
      );
    }
    panel.classList.remove("swap");
    void panel.offsetWidth;
    panel.classList.add("swap");
  };

  nodes.forEach((node, index) => {
    const id = node.dataset["id"] ?? "";
    node.addEventListener("click", () => select(id));
    node.addEventListener("keydown", (event) => {
      const step =
        event.key === "ArrowDown" || event.key === "ArrowRight"
          ? 1
          : event.key === "ArrowUp" || event.key === "ArrowLeft"
            ? -1
            : 0;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(id);
      } else if (step) {
        event.preventDefault();
        const next = nodes[(index + step + nodes.length) % nodes.length];
        if (!next) return;
        select(next.dataset["id"] ?? "");
        next.focus();
      }
    });
  });
}
