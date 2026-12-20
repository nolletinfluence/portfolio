import { prefersReducedMotion } from "./motion";

const BOOST = 0.9;
const MAX_BOOST = 1400;
const DECAY = 0.9;

interface Lane {
  track: HTMLElement;
  set: HTMLElement;
  speed: number;
  dir: number;
  x: number;
  width: number;
  visible: boolean;
}

export function initMarquee(root: ParentNode = document): void {
  if (prefersReducedMotion()) return;
  const lanes: Lane[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-marquee]")) {
    const track = el.querySelector<HTMLElement>(".marquee-track");
    const set = el.querySelector<HTMLElement>(".marquee-set");
    if (!track || !set) continue;
    lanes.push({
      track,
      set,
      speed: Number(el.dataset["speed"]) || 60,
      dir: Number(el.dataset["dir"]) || 1,
      x: 0,
      width: 0,
      visible: false,
    });
  }
  if (!lanes.length) return;

  const measure = () => {
    for (const lane of lanes) {
      lane.width = lane.set.getBoundingClientRect().width;
      const sets = lane.track.children.length;
      const need = Math.ceil(innerWidth / Math.max(lane.width, 1)) + 1;
      for (let i = sets; i < need; i++) {
        const copy = lane.set.cloneNode(true) as HTMLElement;
        copy.setAttribute("aria-hidden", "true");
        lane.track.append(copy);
      }
    }
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const lane = lanes.find((l) => l.track.parentElement === entry.target);
      if (lane) lane.visible = entry.isIntersecting;
    }
  });
  for (const lane of lanes) if (lane.track.parentElement) io.observe(lane.track.parentElement);

  let scrollDir = 1;
  let boost = 0;
  let lastY = scrollY;
  addEventListener(
    "scroll",
    () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      if (dy !== 0) scrollDir = Math.sign(dy);
      boost = Math.min(MAX_BOOST, boost + Math.abs(dy) * BOOST * 60);
    },
    { passive: true },
  );

  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    boost *= DECAY;
    for (const lane of lanes) {
      if (!lane.visible || !lane.width) continue;
      lane.x -= (lane.speed + boost * 0.25) * lane.dir * scrollDir * dt;
      lane.x = ((lane.x % lane.width) - lane.width) % lane.width;
      lane.track.style.transform = `translate3d(${lane.x.toFixed(2)}px, 0, 0)`;
    }
    requestAnimationFrame(tick);
  };

  measure();
  addEventListener("resize", measure, { passive: true });
  document.fonts?.ready.then(measure);
  requestAnimationFrame(tick);
}
