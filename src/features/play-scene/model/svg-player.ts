import type { ScenePlayer } from "@entities/project/client";

const SETTLE = 0.86;

export function createSvgPlayer(host: HTMLElement): ScenePlayer {
  const svg = host.querySelector("svg");
  const animations = () => host.getAnimations({ subtree: true });
  const length = (a: Animation) => Number(a.effect?.getTiming().duration ?? 0);
  const settleAt = () => Math.max(0, ...animations().map(length)) * SETTLE;
  let timers: number[] = [];

  const clearTimers = () => {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  };
  const hold = (a: Animation) => {
    a.pause();
    a.currentTime = length(a) * SETTLE;
  };

  return {
    reset() {
      for (const a of animations()) {
        a.pause();
        a.currentTime = 0;
      }
      svg?.pauseAnimations();
      svg?.setCurrentTime(0);
    },
    settle() {
      clearTimers();
      animations().forEach(hold);
      svg?.pauseAnimations();
      svg?.setCurrentTime(settleAt() / 1000);
    },
    play() {
      clearTimers();
      for (const a of animations()) {
        a.currentTime = 0;
        a.play();
        timers.push(window.setTimeout(() => hold(a), length(a) * SETTLE));
      }
      const end = settleAt();
      svg?.setCurrentTime(0);
      svg?.unpauseAnimations();
      timers.push(
        window.setTimeout(() => {
          svg?.pauseAnimations();
          svg?.setCurrentTime(end / 1000);
        }, end),
      );
    },
  };
}
