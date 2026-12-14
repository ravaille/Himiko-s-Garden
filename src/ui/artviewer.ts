import { BOTTOM_COLORS, BOTTOM_NAMES, HAIR_COLORS, HAIR_COLOR_NAMES, HAIR_NAMES, SKINS, TOP_COLORS, defaultLook, type Look } from "../core/look";
import { TILES } from "../core/world";
import { MAPS } from "../data/world";
import { FACINGS, characterFrame, getCharStyle, setCharStyle, type CharStyle, type Facing } from "./art/chars";
import { NPC_LOOKS } from "./art/looks";
import { paintScene, type Actor } from "./art/scene";
import { Surface } from "./art/surface";
import { TILE } from "./art/tiles";

/**
 * Art viewer (route #art, docs/design/art/43-visualiseur-d-art.md): the characters in the 4 directions with their walking
 * frames, the classic drawing next to the "cute" proposal, a look editor like the character creator, and the towns seen
 * from above with the grid of blocks to draw over. A tool for Romain and the artists: nothing here is part of the game.
 */

const FACING_NAMES: Record<Facing, string> = { down: "Face", up: "Dos", left: "Gauche", right: "Droite" };
const GROUND_NAMES = ["Herbe", "Trottoir", "Sol clair", "Sombre", "Damier"];
const EXTRAS = ["tie", "bow", "bald", "glasses", "mustache", "beard", "cap", "backpack", "cane", "jacket", "coat", "apron"];
const EXTRA_NAMES: Record<string, string> = { tie: "Élastique (couettes)", bow: "Nœud", bald: "Chauve", glasses: "Lunettes", mustache: "Moustache", beard: "Barbe", cap: "Casquette", backpack: "Sac à dos", cane: "Canne", jacket: "Veste", coat: "Manteau", apron: "Tablier" };

interface View {
  who: string;
  look: Look;
  zoom: number;
  ground: number;
  pixelGrid: boolean;
  mapId: string;
  mapZoom: number;
  mapStyle: CharStyle;
  tileGrid: boolean;
  halfGrid: boolean;
  placed: Record<string, { x: number; y: number }>;
  /** Only one of the two styles, or both side by side. */
  show: "both" | CharStyle;
}

const peopleNames = (): Record<string, string> => {
  const names: Record<string, string> = {};
  for (const m of Object.values(MAPS)) for (const n of m.npcs) if (n.look && !names[n.look]) names[n.look] = n.name;
  return names;
};

const cloneLook = (l: Look): Look => ({ ...l, extras: [...(l.extras ?? [])] });
const lookOf = (who: string): Look => (who === "player-m" ? defaultLook("m") : who === "player-f" ? defaultLook("f") : cloneLook(NPC_LOOKS[who] ?? NPC_LOOKS.villager));

/** Draws a surface into a canvas at an integer scale, without smoothing. */
function put(cv: HTMLCanvasElement, s: Surface, k: number): void {
  cv.width = s.w * k;
  cv.height = s.h * k;
  const tmp = document.createElement("canvas");
  tmp.width = s.w;
  tmp.height = s.h;
  tmp.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(s.data), s.w, s.h), 0, 0);
  const ctx = cv.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(tmp, 0, 0, cv.width, cv.height);
}

function lines(ctx: CanvasRenderingContext2D, w: number, h: number, step: number, color: string, dash = false): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.setLineDash(dash ? [3, 3] : []);
  ctx.beginPath();
  for (let x = step; x < w; x += step) {
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, h);
  }
  for (let y = step; y < h; y += step) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(w, Math.round(y) + 0.5);
  }
  ctx.stroke();
}

function frameOf(style: CharStyle, look: Look, facing: Facing, frame: number): Surface {
  const prev = getCharStyle();
  setCharStyle(style);
  const s = characterFrame(look, facing, frame);
  setCharStyle(prev);
  return s;
}

export function startArtViewer(root: HTMLElement): void {
  root.className = "artv";
  const names = peopleNames();
  const view: View = { who: "player-m", look: lookOf("player-m"), zoom: 4, ground: 0, pixelGrid: false, mapId: "hamlet", mapZoom: 1, mapStyle: "cute", tileGrid: true, halfGrid: false, placed: {}, show: "both" };
  let mapSurf: Surface | null = null;
  let tick = 0;

  const swatches = (key: "hairColor" | "skin" | "top" | "bottom", colors: string[], labels?: string[]): string =>
    `<div class="swatches">${colors.map((c, i) => `<button class="sw${view.look[key] === i ? " on" : ""}" style="background:${c}" data-look="${key}" data-v="${i}" title="${labels?.[i] ?? ""}"></button>`).join("")}</div>`;

  const options = (items: [string, string][], cur: string): string => items.map(([v, t]) => `<option value="${v}"${v === cur ? " selected" : ""}>${t}</option>`).join("");

  function charSection(style: CharStyle, title: string, note: string): string {
    const cell = (f: Facing, fr: number) => `<canvas class="cell g${view.ground}" data-style="${style}" data-f="${f}" data-fr="${fr}"></canvas>`;
    const row = (label: string, fr: number) => `<tr><th>${label}</th>${FACINGS.map((f) => `<td>${cell(f, fr)}</td>`).join("")}</tr>`;
    return `<section class="artbox"><h3>${title}</h3><p class="note">${note}</p>
      <table class="sheet"><thead><tr><th></th>${FACINGS.map((f) => `<th>${FACING_NAMES[f]}</th>`).join("")}</tr></thead>
      <tbody>${row("Immobile", 0)}${row("Pas 1", 1)}${row("Pas 2", 2)}
      <tr><th>Marche</th>${FACINGS.map((f) => `<td><canvas class="cell g${view.ground}" data-anim="1" data-style="${style}" data-f="${f}"></canvas></td>`).join("")}</tr></tbody></table></section>`;
  }

  function controls(): string {
    const l = view.look;
    const extras = new Set((l.extras ?? []).map((e) => e.split(":")[0]));
    const people = Object.keys(NPC_LOOKS)
      .map((id): [string, string] => [id, names[id] ? `${names[id]} (${id})` : id]);
    return `<div class="panel ctrls">
      <label>Personnage <select data-ctl="who">${options([["player-m", "Joueur (garçon)"], ["player-f", "Joueuse (fille)"], ...people], view.who)}</select></label>
      <label>Affichage <select data-ctl="show">${options([["both", "Les deux côte à côte"], ["classic", "Ancien style seulement"], ["cute", "Style du jeu seulement"]], view.show)}</select></label>
      <label>Zoom <select data-ctl="zoom">${options([3, 4, 6, 8, 10].map((z) => [String(z), `×${z}`]), String(view.zoom))}</select></label>
      <label>Fond <select data-ctl="ground">${options(GROUND_NAMES.map((n, i) => [String(i), n]), String(view.ground))}</select></label>
      <label class="chk"><input type="checkbox" data-ctl="pixelGrid"${view.pixelGrid ? " checked" : ""}> Grille de pixels</label>
      <hr>
      <div class="seg"><button class="${l.sex === "m" ? "on" : ""}" data-look="sex" data-v="m">♂ Garçon</button><button class="${l.sex === "f" ? "on" : ""}" data-look="sex" data-v="f">♀ Fille</button></div>
      <label>Coiffure <select data-ctl="hair">${options(HAIR_NAMES.map((n, i) => [String(i), n]), String(l.hair))}</select></label>
      <label>Cheveux ${swatches("hairColor", HAIR_COLORS, HAIR_COLOR_NAMES)}</label>
      <label>Peau ${swatches("skin", SKINS)}</label>
      <label>Haut ${swatches("top", TOP_COLORS)}</label>
      <label>Bas ${swatches("bottom", BOTTOM_COLORS)}</label>
      <label>Tenue du bas <select data-ctl="bottomStyle">${options(BOTTOM_NAMES.map((n, i) => [String(i), n]), String(l.bottomStyle))}</select></label>
      <div class="extras">${EXTRAS.map((e) => `<label class="chk"><input type="checkbox" data-extra="${e}"${extras.has(e) ? " checked" : ""}> ${EXTRA_NAMES[e]}</label>`).join("")}</div>
      <div class="row">${["tie", "bow"].filter((k) => extras.has(k)).map((k) => `<label class="chk">${EXTRA_NAMES[k]} <input type="color" data-extracolor="${k}" value="${(l.extras ?? []).find((e) => e.startsWith(k + ":"))?.split(":")[1] ?? "#ff7aa8"}"></label>`).join("")}</div>
      <div class="row"><button data-act="reset">↺ Look d'origine</button><button data-act="copy">📋 Copier le look</button></div>
      <p class="note" id="artnote"></p>
    </div>`;
  }

  function cityControls(): string {
    return `<div class="panel ctrls row">
      <label>Lieu <select data-ctl="mapId">${options(Object.values(MAPS).map((m): [string, string] => [m.id, `${m.name} (${m.rows[0]?.length}×${m.rows.length})`]), view.mapId)}</select></label>
      <label>Zoom <select data-ctl="mapZoom">${options([["1", "×1"], ["1.5", "×1,5"], ["2", "×2"]], String(view.mapZoom))}</select></label>
      <label>Personnages <select data-ctl="mapStyle">${options([["cute", "Style du jeu"], ["classic", "Ancien style"]], view.mapStyle)}</select></label>
      <label class="chk"><input type="checkbox" data-ctl="tileGrid"${view.tileGrid ? " checked" : ""}> Blocs (32 px)</label>
      <label class="chk"><input type="checkbox" data-ctl="halfGrid"${view.halfGrid ? " checked" : ""}> Demi-blocs</label>
    </div>`;
  }

  function render(): void {
    const showClassic = view.show !== "cute";
    const showCute = view.show !== "classic";
    root.innerHTML = `<header><a href="./">← Le jeu</a><h1>Visualiseur d'art</h1><span class="note">Persos : ${Object.keys(NPC_LOOKS).length} · cliquer sur la carte pose le personnage choisi</span></header>
      <div class="top">${controls()}
        ${showClassic ? charSection("classic", "Ancien style", "Dessiné en 16×24 puis doublé (32×48 à l'écran). N'est plus utilisé dans le jeu.") : ""}
        ${showCute ? charSection("cute", "Style du jeu (mignon)", "Dessiné directement en 32×48 : grosse tête, grands yeux, volumes, contour doux.") : ""}
      </div>
      <h2>Toutes les coiffures (avec les couleurs du personnage choisi)</h2>
      <div class="hairgrid">${HAIR_NAMES.map((n, i) => `<figure><div class="hrow">${(["down", "up", "left"] as Facing[]).map((f) => `<canvas class="hc g${view.ground}" data-hair="${i}" data-f="${f}"></canvas>`).join("")}</div><figcaption>${i}. ${n}</figcaption></figure>`).join("")}</div>
      <h2>Toutes les couleurs de cheveux</h2>
      <div class="hairgrid">${HAIR_COLOR_NAMES.map((n, i) => `<figure><canvas class="hc g${view.ground}" data-color="${i}" data-f="down"></canvas><figcaption>${n}</figcaption></figure>`).join("")}</div>
      <h2>Les villes vues du dessus</h2>
      ${cityControls()}
      <div class="citybody">
        <div class="mapwrap"><canvas id="mapcv"></canvas><canvas id="mapgrid"></canvas></div>
        <div class="panel loupewrap"><div class="note" id="mapinfo">Survole la carte : loupe sur 4×4 blocs ; traits pleins = blocs, pointillés = demi-blocs, fins = pixels du dessin actuel (2 px).</div><canvas id="loupe" width="384" height="384"></canvas></div>
      </div>`;
    drawChars();
    drawGalleries();
    drawMap();
  }

  function drawGalleries(): void {
    for (const cv of root.querySelectorAll<HTMLCanvasElement>("canvas.hc")) {
      const look = { ...view.look };
      if (cv.dataset.hair) look.hair = Number(cv.dataset.hair);
      if (cv.dataset.color) look.hairColor = Number(cv.dataset.color);
      put(cv, frameOf("cute", look, cv.dataset.f as Facing, 0), 3);
    }
  }

  function drawChars(): void {
    for (const cv of root.querySelectorAll<HTMLCanvasElement>("canvas.cell")) {
      const style = cv.dataset.style as CharStyle;
      const facing = cv.dataset.f as Facing;
      const fr = cv.dataset.anim ? [0, 1, 0, 2][tick % 4] : Number(cv.dataset.fr);
      put(cv, frameOf(style, view.look, facing, fr), view.zoom);
      if (view.pixelGrid) lines(cv.getContext("2d")!, cv.width, cv.height, view.zoom * (style === "classic" ? 2 : 1), "rgba(0,0,0,.16)");
    }
  }

  function mapActors(): Actor[] {
    const m = MAPS[view.mapId];
    const actors: Actor[] = m.npcs.filter((n) => !n.unless || n.unless).map((n) => ({ x: n.x, y: n.y, facing: n.dir as Facing, frame: 0, look: n.look ?? "villager" }));
    const spot = view.placed[view.mapId] ?? defaultSpot();
    actors.push({ x: spot.x, y: spot.y, facing: "down", frame: 0, look: view.look });
    return actors;
  }

  function defaultSpot(): { x: number; y: number } {
    const m = MAPS[view.mapId];
    const cx = Math.floor(m.rows[0].length / 2);
    const cy = Math.floor(m.rows.length / 2);
    let best = { x: cx, y: cy };
    let bestD = 1e9;
    m.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (!TILES[ch]?.walkable || m.npcs.some((n) => n.x === x && n.y === y)) return;
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      if (d < bestD) (bestD = d), (best = { x, y });
    }));
    return best;
  }

  function drawMap(): void {
    const m = MAPS[view.mapId];
    const cv = root.querySelector<HTMLCanvasElement>("#mapcv");
    const gv = root.querySelector<HTMLCanvasElement>("#mapgrid");
    if (!cv || !gv) return;
    const s = new Surface(m.rows[0].length * TILE, m.rows.length * TILE);
    const prev = getCharStyle();
    setCharStyle(view.mapStyle);
    paintScene(s, m.rows, mapActors(), 0, 0, 0);
    setCharStyle(prev);
    mapSurf = s;
    put(cv, s, view.mapZoom);
    gv.width = cv.width;
    gv.height = cv.height;
    const ctx = gv.getContext("2d")!;
    ctx.clearRect(0, 0, gv.width, gv.height);
    if (view.halfGrid) lines(ctx, gv.width, gv.height, (TILE / 2) * view.mapZoom, "rgba(255,255,255,.22)", true);
    if (view.tileGrid) lines(ctx, gv.width, gv.height, TILE * view.mapZoom, "rgba(255,255,255,.5)");
  }

  function loupe(px: number, py: number): void {
    const lp = root.querySelector<HTMLCanvasElement>("#loupe");
    const info = root.querySelector<HTMLElement>("#mapinfo");
    if (!lp || !mapSurf) return;
    const m = MAPS[view.mapId];
    const tx = Math.floor(px / TILE);
    const ty = Math.floor(py / TILE);
    const ch = m.rows[ty]?.[tx] ?? " ";
    const npc = m.npcs.find((n) => n.x === tx && n.y === ty);
    if (info) info.textContent = `Bloc (${tx}, ${ty}) · « ${ch} » ${TILES[ch]?.name ?? ""}${TILES[ch]?.walkable ? " · marchable" : ""}${npc ? ` · ${npc.name}` : ""}`;
    const size = 128;
    const x0 = Math.max(0, Math.min(mapSurf.w - size, Math.round(px - size / 2)));
    const y0 = Math.max(0, Math.min(mapSurf.h - size, Math.round(py - size / 2)));
    put(lp, mapSurf.crop(x0, y0, Math.min(size, mapSurf.w), Math.min(size, mapSurf.h)), 3);
    const ctx = lp.getContext("2d")!;
    // native pixels of the current drawing (2 screen pixels), then half blocks, then blocks (aligned on the map grid)
    const off = (n: number, step: number) => (((-n % step) + step) % step) * 3;
    const stripe = (step: number, color: string, dash: boolean) => {
      ctx.strokeStyle = color;
      ctx.setLineDash(dash ? [3, 3] : []);
      ctx.beginPath();
      for (let x = off(x0, step) ; x < lp.width; x += step * 3) (ctx.moveTo(Math.round(x) + 0.5, 0), ctx.lineTo(Math.round(x) + 0.5, lp.height));
      for (let y = off(y0, step); y < lp.height; y += step * 3) (ctx.moveTo(0, Math.round(y) + 0.5), ctx.lineTo(lp.width, Math.round(y) + 0.5));
      ctx.stroke();
    };
    stripe(2, "rgba(0,0,0,.12)", false);
    stripe(16, "rgba(255,255,255,.3)", true);
    stripe(32, "rgba(255,255,255,.7)", false);
  }

  const sync = (): void => {
    const note = root.querySelector<HTMLElement>("#artnote");
    if (note) note.textContent = "";
  };

  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    const ctl = t.dataset.ctl;
    if (t.dataset.extracolor) {
      const key = t.dataset.extracolor;
      view.look.extras = [...(view.look.extras ?? []).filter((x) => x.split(":")[0] !== key), `${key}:${t.value}`];
      return render();
    }
    if (t.dataset.extra) {
      const key = t.dataset.extra;
      const list = (view.look.extras ?? []).filter((x) => x.split(":")[0] !== key);
      if ((t as HTMLInputElement).checked) list.push(key);
      view.look.extras = list;
      return render();
    }
    if (!ctl) return;
    if (ctl === "who") {
      view.who = t.value;
      view.look = lookOf(t.value);
    } else if (ctl === "show") view.show = t.value as View["show"];
    else if (ctl === "zoom") view.zoom = Number(t.value);
    else if (ctl === "ground") view.ground = Number(t.value);
    else if (ctl === "pixelGrid") view.pixelGrid = (t as HTMLInputElement).checked;
    else if (ctl === "hair") view.look.hair = Number(t.value);
    else if (ctl === "bottomStyle") view.look.bottomStyle = Number(t.value) as Look["bottomStyle"];
    else if (ctl === "mapId") view.mapId = t.value;
    else if (ctl === "mapZoom") view.mapZoom = Number(t.value);
    else if (ctl === "mapStyle") view.mapStyle = t.value as CharStyle;
    else if (ctl === "tileGrid") view.tileGrid = (t as HTMLInputElement).checked;
    else if (ctl === "halfGrid") view.halfGrid = (t as HTMLInputElement).checked;
    render();
  });

  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-look],[data-act],#mapgrid");
    if (!el) return;
    if (el.id === "mapgrid") {
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * (mapSurf?.w ?? 1);
      const py = ((e.clientY - r.top) / r.height) * (mapSurf?.h ?? 1);
      view.placed[view.mapId] = { x: Math.floor(px / TILE), y: Math.floor(py / TILE) };
      return drawMap();
    }
    if (el.dataset.look) {
      const key = el.dataset.look as keyof Look;
      if (key === "sex") view.look = { ...defaultLook(el.dataset.v === "f" ? "f" : "m"), extras: view.look.extras };
      else (view.look[key] as number) = Number(el.dataset.v);
      return render();
    }
    if (el.dataset.act === "reset") {
      view.look = lookOf(view.who);
      return render();
    }
    if (el.dataset.act === "copy") {
      void navigator.clipboard?.writeText(JSON.stringify(view.look)).then(sync, sync);
      const note = root.querySelector<HTMLElement>("#artnote");
      if (note) note.textContent = "Look copié : colle-le dans le chat pour que je l'enregistre.";
    }
  });

  root.addEventListener("mousemove", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("#mapgrid");
    if (!el || !mapSurf) return;
    const r = el.getBoundingClientRect();
    loupe(((e.clientX - r.left) / r.width) * mapSurf.w, ((e.clientY - r.top) / r.height) * mapSurf.h);
  });

  window.setInterval(() => {
    if (!root.isConnected) return;
    tick++;
    for (const cv of root.querySelectorAll<HTMLCanvasElement>("canvas[data-anim]")) {
      put(cv, frameOf(cv.dataset.style as CharStyle, view.look, cv.dataset.f as Facing, [0, 1, 0, 2][tick % 4]), view.zoom);
      if (view.pixelGrid) lines(cv.getContext("2d")!, cv.width, cv.height, view.zoom * (cv.dataset.style === "classic" ? 2 : 1), "rgba(0,0,0,.16)");
    }
  }, 180);

  render();
}
