import { clamp, prefersReducedMotion } from "@shared/lib";
import { paintIcon } from "./icon";
import { CONTEXT } from "./gl";
import { runStage } from "./stage";

const SCENE_STYLES = ["opacity", "transform", "--off"];
const ROOT_STYLES = ["--scene-bg", "--scene-ink", "--sink"];
const STEPS: Partial<Record<string, number>> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
const PAGE_STYLES = ["--now", "--next", "--page"];

export function initShowcase(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  const scenes = [...root.querySelectorAll<HTMLElement>("[data-scene]")];
  if (!stage) return;
  const isFlat = () => root.classList.contains("is-flat");
  const indexOf = (hash: string) => scenes.findIndex((scene) => `#${scene.id}` === hash);

  const goTo = (index: number, behavior: ScrollBehavior) => {
    const scene = scenes[index];
    if (!scene) return;
    if (isFlat()) {
      scene.scrollIntoView({ behavior });
      return;
    }
    const span = root.offsetHeight - stage.offsetHeight;
    scrollTo({ top: root.offsetTop + (span * index) / (scenes.length - 1), behavior });
  };

  const goFlat = () => {
    const at = scenes.findIndex((scene) => scene.classList.contains("is-on"));
    root.classList.replace("is-live", "is-flat");
    for (const name of ROOT_STYLES) root.style.removeProperty(name);
    for (const name of PAGE_STYLES) document.documentElement.style.removeProperty(name);
    for (const scene of scenes) for (const name of SCENE_STYLES) scene.style.removeProperty(name);
    paintIcon(null);
    if (at > 0) goTo(at, "instant");
  };

  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href^='#']"))
    link.addEventListener("click", (event) => {
      const index = indexOf(link.hash);
      if (index < 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      goTo(index, prefersReducedMotion() ? "instant" : "smooth");
      scenes[index]?.focus({ preventScroll: true });
    });
  addEventListener("keydown", (event) => {
    const step = STEPS[event.key];
    if (!step || isFlat() || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (event.repeat) return;
    const span = root.offsetHeight - stage.offsetHeight;
    const at = Math.round(((scrollY - root.offsetTop) / span) * (scenes.length - 1));
    goTo(clamp(at + step, 0, scenes.length - 1), prefersReducedMotion() ? "instant" : "smooth");
  });
  addEventListener("hashchange", () => goTo(indexOf(location.hash), "instant"));
  root.addEventListener("focusin", ({ target }) => {
    if (isFlat() || !(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
    const scene = target.closest<HTMLElement>("[data-scene]");
    if (scene && scene !== target && !scene.classList.contains("is-on")) goTo(scenes.indexOf(scene), "instant");
  });

  if (!root.querySelector<HTMLCanvasElement>("[data-canvas]")?.getContext("webgl2", CONTEXT)) {
    root.classList.add("is-flat");
    return;
  }
  root.classList.add("is-live");
  const start = Math.max(indexOf(location.hash), 0);
  scenes[start]?.classList.add("is-on");
  if (start) goTo(start, "instant");

  runStage(root, goFlat).catch((error: unknown) => {
    console.warn(error);
    goFlat();
  });
}
