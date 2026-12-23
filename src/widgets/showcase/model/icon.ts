import type { Tone } from "@entities/project";

const STEMS = "M11 53V19l13 9v25zM40 26V11h13v35z";
const BLADE = "M11 11h13l29 42H40z";

const link = () => document.querySelector<HTMLLinkElement>("link[rel='icon'][type='image/svg+xml']");
let original: string | undefined;

export function paintIcon(tone: Tone | null): void {
  const icon = link();
  if (!icon) return;
  original ??= icon.href;
  if (!tone) {
    icon.href = original;
    return;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${tone.bg}"/><g fill="${tone.ink}"><path d="${STEMS}" opacity=".6"/><path d="${BLADE}"/></g></svg>`;
  icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
