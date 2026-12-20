export function prefersReducedMotion(): boolean {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function hasFinePointer(): boolean {
  return matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function onceInView(targets: Iterable<Element>, onEnter: (el: Element) => void, threshold = 0.2): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        onEnter(entry.target);
      }
    },
    { threshold, rootMargin: "0px 0px -8% 0px" },
  );
  for (const el of targets) observer.observe(el);
}

export function onceReached(
  targets: Iterable<Element>,
  onEnter: (el: Element, passed: boolean) => void,
  options: IntersectionObserverInit,
): void {
  const pending = new Set(targets);
  if (!pending.size) return;
  let queued = false;
  const finish = (el: Element, passed: boolean) => {
    pending.delete(el);
    observer.unobserve(el);
    onEnter(el, passed);
    if (!pending.size) removeEventListener("scroll", onScroll);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) finish(entry.target, false);
      else if (entry.boundingClientRect.bottom <= 0) finish(entry.target, true);
    }
  }, options);
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      for (const el of pending) if (el.getBoundingClientRect().bottom <= 0) finish(el, true);
    });
  };
  for (const el of pending) observer.observe(el);
  addEventListener("scroll", onScroll, { passive: true });
}

export function observeHold(el: HTMLElement, onChange: (held: boolean) => void): void {
  let hovered = false;
  let focused = false;
  const emit = () => onChange(hovered || focused);
  el.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    emit();
  });
  el.addEventListener("pointerleave", () => {
    hovered = false;
    emit();
  });
  el.addEventListener("focusin", () => {
    focused = true;
    emit();
  });
  el.addEventListener("focusout", (event) => {
    if (el.contains(event.relatedTarget as Node | null)) return;
    focused = false;
    emit();
  });
}

export function forceReflow(el: HTMLElement): void {
  void el.offsetWidth;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
