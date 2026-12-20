import { createGlobe, type ScenePlayer } from "@entities/project/client";
import { hasFinePointer, onceInView, prefersReducedMotion } from "@shared/lib";
import { createSvgPlayer } from "./model/svg-player";

export function initScenePlayback(root: ParentNode = document): void {
  const reduced = prefersReducedMotion();
  const players = new Map<HTMLElement, ScenePlayer>();
  for (const host of root.querySelectorAll<HTMLElement>("[data-scene]")) {
    const player = host.dataset["kind"] === "globe" ? createGlobe(host, reduced) : createSvgPlayer(host);
    players.set(host, player);
    if (reduced) player.settle();
    else player.reset();
  }
  if (reduced) return;
  onceInView(players.keys(), (host) => players.get(host as HTMLElement)?.play(), 0.45);
  if (!hasFinePointer()) return;
  players.forEach((player, host) => {
    host.closest("[data-scene-host]")?.addEventListener("pointerenter", () => player.play());
  });
}
