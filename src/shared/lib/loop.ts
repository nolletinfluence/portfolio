const MAX_FRAME_S = 0.05;

export interface Ticker {
  start(): void;
  stop(): void;
}

export function createTicker(step: (dt: number) => boolean): Ticker {
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, MAX_FRAME_S);
    last = now;
    raf = step(dt) ? requestAnimationFrame(frame) : 0;
  };
  return {
    start() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

export interface Loop {
  readonly width: number;
  measure(): void;
  wrap(x: number): number;
}

export function createLoop(track: HTMLElement, set: HTMLElement, span: () => number): Loop {
  let width = 0;
  return {
    get width() {
      return width;
    },
    measure() {
      width = set.getBoundingClientRect().width;
      const need = Math.ceil(span() / Math.max(width, 1)) + 2;
      for (let i = track.children.length; i < need; i++) {
        const copy = set.cloneNode(true) as HTMLElement;
        copy.setAttribute("aria-hidden", "true");
        track.append(copy);
      }
    },
    wrap(x) {
      return width ? ((x % width) - width) % width : x;
    },
  };
}
