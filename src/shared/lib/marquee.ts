import { createLoop, createTicker, type Loop } from "./loop";
import { observeHold, observeVisibility, onResize, prefersReducedMotion } from "./motion";
import { onScrollFrame } from "./scroll";

export const MARQUEE_SPEED = 60;

const BOOST_PER_PX = 54;
const MAX_BOOST = 1400;
const DECAY = 0.9;
const BOOST_SHARE = 0.25;

interface Lane {
  loop: Loop;
  track: HTMLElement;
  speed: number;
  dir: number;
  x: number;
  visible: boolean;
  held: boolean;
}

export function initMarquee(root: ParentNode = document): void {
  if (prefersReducedMotion()) return;
  const lanes: Lane[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-marquee]")) {
    const track = el.querySelector<HTMLElement>(".marquee-track");
    const set = el.querySelector<HTMLElement>(".marquee-set");
    if (!track || !set) continue;
    const lane: Lane = {
      loop: createLoop(track, set, () => innerWidth),
      track,
      speed: Number(el.dataset["speed"]) || MARQUEE_SPEED,
      dir: Number(el.dataset["dir"]) || 1,
      x: 0,
      visible: false,
      held: false,
    };
    lanes.push(lane);
    observeVisibility(el, (visible) => {
      lane.visible = visible;
      if (visible) ticker.start();
    });
    observeHold(el, (held) => {
      lane.held = held;
    });
  }
  if (!lanes.length) return;

  let scrollDir = 1;
  let boost = 0;
  let lastY = scrollY;

  const ticker = createTicker((dt) => {
    boost *= DECAY;
    let running = false;
    for (const lane of lanes) {
      if (!lane.visible || !lane.loop.width) continue;
      running = true;
      if (lane.held) continue;
      lane.x = lane.loop.wrap(lane.x - (lane.speed + boost * BOOST_SHARE) * lane.dir * scrollDir * dt);
      lane.track.style.transform = `translate3d(${lane.x.toFixed(2)}px, 0, 0)`;
    }
    return running;
  });

  onScrollFrame({
    write: () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      if (dy !== 0) scrollDir = Math.sign(dy);
      boost = Math.min(MAX_BOOST, boost + Math.abs(dy) * BOOST_PER_PX);
    },
  });

  const measure = () => {
    for (const lane of lanes) lane.loop.measure();
    ticker.start();
  };
  measure();
  onResize(measure);
  document.fonts?.ready.then(measure);
}
