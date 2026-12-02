/**
 * Duel effects drawn above the board: arrows saying who hits whom. An SVG layer over the page (it ignores the mouse);
 * the arrows are measured on the real elements, so they follow the layout.
 */

const NS = "http://www.w3.org/2000/svg";
let layer: SVGSVGElement | null = null;

function ensureLayer(): SVGSVGElement {
  if (layer && document.body.contains(layer)) return layer;
  layer = document.createElementNS(NS, "svg");
  layer.id = "fx";
  document.body.appendChild(layer);
  return layer;
}

export function clearArrows(): void {
  layer?.replaceChildren();
}

export interface ArrowStyle {
  color: string;
  width: number;
  /** SVG dash pattern ("6 5" = dashed). */
  dash?: string;
  opacity?: number;
}

/** An arrow from the centre of one element to the centre of another (shortened so that it does not hide the cards). */
export function arrow(from: Element, to: Element, style: ArrowStyle): void {
  const svg = ensureLayer();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const x1 = a.left + a.width / 2;
  const y1 = a.top + a.height / 2;
  const x2 = b.left + b.width / 2;
  const y2 = b.top + b.height / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const start = Math.min(a.height, a.width) * 0.32;
  const end = Math.min(b.height, b.width) * 0.38;
  const sx = x1 + ux * start;
  const sy = y1 + uy * start;
  const ex = x2 - ux * end;
  const ey = y2 - uy * end;
  const head = 5 + style.width * 2.2;
  const g = document.createElementNS(NS, "g");
  g.setAttribute("opacity", String(style.opacity ?? 1));
  const line = document.createElementNS(NS, "line");
  line.setAttribute("x1", String(sx));
  line.setAttribute("y1", String(sy));
  line.setAttribute("x2", String(ex - ux * head * 0.6));
  line.setAttribute("y2", String(ey - uy * head * 0.6));
  line.setAttribute("stroke", style.color);
  line.setAttribute("stroke-width", String(style.width));
  line.setAttribute("stroke-linecap", "round");
  if (style.dash) line.setAttribute("stroke-dasharray", style.dash);
  const tip = document.createElementNS(NS, "polygon");
  const px = -uy;
  const py = ux;
  tip.setAttribute("points", `${ex},${ey} ${ex - ux * head * 1.6 + px * head},${ey - uy * head * 1.6 + py * head} ${ex - ux * head * 1.6 - px * head},${ey - uy * head * 1.6 - py * head}`);
  tip.setAttribute("fill", style.color);
  // dark halo so that the arrow reads on any background
  const halo = line.cloneNode() as SVGLineElement;
  halo.setAttribute("stroke", "#000000aa");
  halo.setAttribute("stroke-width", String(style.width + 3));
  halo.removeAttribute("stroke-dasharray");
  g.append(halo, line, tip);
  svg.appendChild(g);
}
