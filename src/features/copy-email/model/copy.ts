import { forceReflow } from "@shared/lib";
import { burst } from "./burst";

const RESET_MS = 1800;

export function initCopyEmail(button: HTMLButtonElement): void {
  const label = button.querySelector<HTMLElement>(".copy-label");
  const value = button.dataset["copy"];
  if (!label || !value) return;
  const idle = label.textContent?.trim() ?? "";
  let reset = 0;

  const show = (text: string, ok: boolean) => {
    label.textContent = text;
    button.classList.remove("is-pop");
    forceReflow(button);
    button.classList.toggle("is-done", ok);
    button.classList.toggle("is-failed", !ok);
    button.classList.add("is-pop");
    window.clearTimeout(reset);
    reset = window.setTimeout(() => {
      label.textContent = idle;
      button.classList.remove("is-done", "is-failed", "is-pop");
    }, RESET_MS);
  };

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      show(button.dataset["failed"] ?? idle, false);
      return;
    }
    show(button.dataset["done"] ?? idle, true);
    burst(button);
  });
}
