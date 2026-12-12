/**
 * Tooltips for the highlighted words of the cards (keywords, grades, kinds of card, personalities): any element with a `data-tip`.
 * One floating box outside the cards (a card clips its content), so it is never cut off.
 */
let box: HTMLDivElement | null = null;

function tipOf(el: EventTarget | null): HTMLElement | null {
  return el instanceof Element ? el.closest<HTMLElement>("[data-tip]") : null;
}

function show(el: HTMLElement): void {
  if (!el.dataset.tip) return;
  box ??= Object.assign(document.createElement("div"), { id: "tip" });
  if (!box.isConnected) document.body.appendChild(box);
  box.textContent = el.dataset.tip;
  box.style.display = "block";
  const r = el.getBoundingClientRect();
  const w = box.offsetWidth;
  const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
  const above = r.top - box.offsetHeight - 8;
  box.style.left = `${left}px`;
  box.style.top = `${above > 8 ? above : r.bottom + 8}px`;
}

export function installTooltips(): void {
  document.addEventListener("mouseover", (e) => {
    const el = tipOf(e.target);
    if (el) show(el);
  });
  document.addEventListener("mouseout", (e) => {
    if (tipOf(e.target) && box) box.style.display = "none";
  });
  document.addEventListener("scroll", () => box && (box.style.display = "none"), true);
}
