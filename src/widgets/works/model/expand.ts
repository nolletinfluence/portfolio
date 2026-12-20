export function initExpand(root: ParentNode = document): void {
  for (const toggle of root.querySelectorAll<HTMLButtonElement>("[data-expand]")) {
    const card = toggle.closest("article");
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    if (!card || !panel) continue;
    panel.inert = true;
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      card.classList.toggle("is-open", open);
      panel.inert = !open;
    });
  }
}
