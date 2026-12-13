/**
 * Intro cinematic (docs/design/13-intro-story.md, art standard in docs/design/14-art-standard.md).
 * Himiko vs the Demon -> world-championship arena -> the arena on a TV -> the camera pulls back into the living room, Mum speaks.
 * Native resolution 384x216, upscaled without smoothing. Pixel art is DRAWN BY CODE for now; a PNG dropped in public/art/<scene>.png
 * (384x216) replaces the drawn version of that scene. Pacing is manual: Enter / Space / click = next, Esc = skip everything.
 */

const W = 384;
const H = 216;

import { DEMON_H, HIMIKO_H, drawDemon, drawHimiko } from "./art/legend";
import { AGLOM_LOOK, LAISHI_LOOK, SEAT_W, elderBelly, raisedArm, speechBubble, spectator } from "./art/arena";
import { characterFrame } from "./art/chars";
import { NPC_LOOKS } from "./art/looks";
import { BOTTOM_COLORS, HAIR_COLORS, SKINS, defaultLook, type Look } from "../core/look";
import { Surface, shade } from "./art/surface";
import { sentencesForBubbles } from "../core/sentences";
import { silenceMusic } from "./audio";
import { typeInto, voiceOf, type Typing, type Voice } from "./dialogfx";

type Scene = "legend" | "arena" | "tv" | "room";
/** The two commentators of the final, like e-sport on TV: 1 plays the hype, 2 explains. */
type Who = "narrator" | "commentator1" | "commentator2" | "Maman";
interface Beat {
  scene: Scene;
  who: Who;
  text: string;
  /** A beat without text lasts this long (ms): the picture tells the story, no narrator. */
  hold?: number;
  /** The name of this finalist is called: they salute, and their fans in the crowd raise coloured heart signs. */
  cheer?: "laishi" | "aglom";
  /** The character creator opens on this line, once it is typed (Romain, 2026-12-13); the created player then appears on the sofa. */
  create?: boolean;
  /** A fan of the crowd talks to the camera (a bubble, no sound), once. */
  bubble?: "hey" | "coucou";
  /** Beats of this kind end with the player's choice. */
  choice?: { label: string; reply?: string[] }[];
}

const RAW_BEATS: Beat[] = [
  // the legend keeps its narrator (the only place of the game, Romain 2026-12-12) and the strange music; the world final is silent, then the crowd and the commentator
  { scene: "legend", who: "narrator", text: "<solemn>Une légende dit que la princesse {y|Himiko} affrontait les {r|Démons} pour sauver le monde." },
  { scene: "legend", who: "narrator", text: "<solemn>La légende a donné un jeu de cartes, que le monde entier a adopté." },
  // the two commentators present the final (e-sport on TV): 1 = hype, 2 = calm explanations. Lines of 2 marked DRAFT are Claude's, to be rewritten.
  { scene: "arena", who: "commentator1", text: "<calm>Aujourd'hui s'affrontent les meilleurs joueurs de <cheer>{!|HIMIKOOO'S GARDEEN} !" },
  // DRAFT
  { scene: "arena", who: "commentator2", text: "<calm>Comme chaque année, la finale du championnat du monde. Un seul titre en jeu.", bubble: "hey" },
  { scene: "arena", who: "commentator1", text: "<fast><calm>Et aujourd'hui s'affrontent <cheer>{!|LAI-SHIII} !", cheer: "laishi" },
  // DRAFT
  { scene: "arena", who: "commentator2", text: "<calm>Deux styles que tout oppose. Ça promet.", bubble: "coucou" },
  { scene: "arena", who: "commentator1", text: "<calm>Et face à lui, mesdames et messieurs, c'est <cheer>{!|AGLOOOOOMMM} ! <calm>Il est là, pour son <cheer>{!|3E} {!|TITRE} !", cheer: "aglom" },
  { scene: "tv", who: "commentator2", text: "<calm>Dix titres dans une longue carrière… et le seul à en avoir {y|trois consécutifs}…" },
  { scene: "tv", who: "commentator1", text: "<cheer>{!|Du jamais vu} !" },
  { scene: "room", who: "Maman", text: "Hé ! Justement, je voulais te voir.", create: true },
  { scene: "room", who: "Maman", text: "Tu as sûrement remarqué le nouveau voisin ? Le vieil homme qui vient de s'installer dans la maison au bout du chemin." },
  { scene: "room", who: "Maman", text: "Il a l'air d'avoir pas mal de difficultés à s'installer. Il y a encore des cartons partout et quelques meubles à déplacer." },
  {
    scene: "room",
    who: "Maman",
    text: "Tu pourrais aller lui donner un coup de main demain matin ? Ça ne devrait pas te prendre bien longtemps.",
    choice: [
      { label: "Ok" },
      { label: "Pourquoi moi ?", reply: ["<angry>{y|Parce que}</> tu as beaucoup à apprendre d'un homme de cet âge ! Et puis, {~|ça te fera sortir un peu.}"] },
    ],
  },
];

/** One bubble per sentence, for the rhythm; the choice stays on the last piece. */
export const BEATS: Beat[] = RAW_BEATS.flatMap((b) => {
  if (!b.text) return [b];
  const parts = sentencesForBubbles(b.text);
  return parts.map((t, i) => ({ ...b, text: t, choice: i === parts.length - 1 ? b.choice : undefined, cheer: i === 0 ? b.cheer : undefined, bubble: i === 0 ? b.bubble : undefined, create: i === parts.length - 1 ? b.create : undefined }));
});

const ZOOM_MS = 2600;

/** Who has just been called, and when (ms, same clock as the frames): the finalist salutes, the crowd reacts. */
let cheer: { who: "laishi" | "aglom"; at: number } | null = null;
const CHEER_MS = 4300;
/** The player once created (null until then): seen from behind on the sofa. */
let playerLook: Look | null = null;
/** The fan who talks to the camera, shown once for a few seconds. */
let fanSay: { which: "hey" | "coucou"; at: number } | null = null;
const FAN_TEXT = { hey: "Hey, je suis à la télé !", coucou: "Coucou maman !" };
const FAN_MS = 4200;
/** 0..1: how far the heart signs of the called finalist's fans have risen (up quickly, down gently at the end). */
const cheerRise = (t: number): number => (cheer ? Math.max(0, Math.min(1, (t - cheer.at) / 350, (CHEER_MS - (t - cheer.at)) / 500)) : 0);

// ------------------------------------------------------------------ pixel toolkit
type C = CanvasRenderingContext2D;
const rect = (c: C, col: string, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
/** Filled rectangle with a 1px dark outline. */
const box = (c: C, x: number, y: number, w: number, h: number, fill: string, line = "#0a0612") => {
  rect(c, line, x - 1, y - 1, w + 2, h + 2);
  rect(c, fill, x, y, w, h);
};
/** Checkerboard dither of `col` over an area (cheap 2-tone shading). */
const dither = (c: C, col: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = col;
  for (let j = 0; j < h; j++) for (let i = (j & 1); i < w; i += 2) c.fillRect(x + i, y + j, 1, 1);
};
/** Vertical bands with dithered seams: a pixel-art gradient. */
const bands = (c: C, x: number, y: number, w: number, h: number, cols: string[]) => {
  const bh = h / cols.length;
  cols.forEach((col, i) => {
    rect(c, col, x, y + i * bh, w, Math.ceil(bh));
    if (i > 0) dither(c, col, x, Math.round(y + i * bh) - 2, w, 2);
  });
};
const disc = (c: C, col: string, cx: number, cy: number, r: number) => {
  c.fillStyle = col;
  for (let j = -r; j <= r; j++) {
    const half = Math.floor(Math.sqrt(r * r - j * j));
    c.fillRect(Math.round(cx - half), Math.round(cy + j), half * 2 + 1, 1);
  }
};
/** Deterministic pseudo-random in [0,1). */
const rnd = (n: number) => (((Math.sin(n * 127.1) * 43758.5453) % 1) + 1) % 1;

// ------------------------------------------------------------------ scenes
/** Shrine courtyard at night: Himiko (left) and the Demon (right), cards raised, a big moon between them. */
function legend(c: C, t: number): void {
  bands(c, 0, 0, W, 130, ["#120a2c", "#1b1040", "#2a1452", "#3d1a60", "#5a2468", "#7a2f6c"]);
  for (let i = 0; i < 70; i++) {
    const tw = Math.sin(t / 500 + i) > 0.2;
    rect(c, tw ? "#ffffff" : "#8a82c8", rnd(i) * W, rnd(i + 99) * 80, 1, 1);
  }
  // moon with craters and halo
  disc(c, "#3a2260", 192, 74, 54);
  disc(c, "#f4e8c8", 192, 74, 44);
  disc(c, "#f4e8c8", 189, 71, 41);
  for (const [dx, dy, r] of [[-14, -10, 8], [12, 8, 11], [-8, 20, 5], [20, -16, 4]] as const) {
    disc(c, "#d8c498", 192 + dx, 74 + dy, r);
    disc(c, "#ecdcb4", 191 + dx, 73 + dy, r - 2);
  }
  // far mountains and a pagoda silhouette
  for (let x = 0; x < W; x += 2) rect(c, "#2b1648", x, 112 - 18 * Math.abs(Math.sin(x / 47 + 1)) - 6 * Math.sin(x / 13), 2, 40);
  for (let k = 0; k < 4; k++) {
    rect(c, "#1a0d30", 296 - k * 4, 96 - k * 12, 40 + k * 8, 3);
    rect(c, "#1a0d30", 304 - k * 0, 99 - k * 12, 24, 9);
  }
  rect(c, "#1a0d30", 314, 48, 4, 12);
  // torii gate
  rect(c, "#a8203c", 40, 82, 6, 58);
  rect(c, "#a8203c", 100, 82, 6, 58);
  rect(c, "#d03a54", 30, 76, 86, 7);
  rect(c, "#8a1a30", 30, 83, 86, 2);
  rect(c, "#a8203c", 46, 90, 54, 4);
  // stone courtyard with perspective seams
  bands(c, 0, 138, W, 78, ["#2a2038", "#241a30", "#1e1628", "#18101f"]);
  rect(c, "#3a2e4c", 0, 137, W, 2);
  for (let i = -6; i < 16; i++) rect(c, "#14101c", 192 + i * 46, 140, 1, 76);
  for (let y = 146; y < 216; y += 16) rect(c, "#14101c", 0, y, W, 1);
  // lanterns (flicker)
  for (const x of [20, 364]) {
    rect(c, "#14101c", x - 1, 108, 3, 40);
    box(c, x - 7, 96, 15, 17, "#e8a43a");
    const f = 0.55 + 0.45 * Math.sin(t / 130 + x);
    c.fillStyle = `rgba(255,190,80,${0.1 * f})`;
    c.fillRect(x - 40, 70, 80, 90);
    rect(c, "#fff2b0", x - 3, 100, 7, 9);
  }
  himiko(c, 112, 166, t);
  demon(c, 278, 166, t);
}

/** A Surface drawn once per pose and kept (the figures are about 100x100 pixels: cheap to cache, slow to redraw every frame). */
const figCache = new Map<string, HTMLCanvasElement>();
function cached(key: string, make: () => Surface): HTMLCanvasElement {
  let cv = figCache.get(key);
  if (!cv) {
    const s = make();
    cv = document.createElement("canvas");
    cv.width = s.w;
    cv.height = s.h;
    cv.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(s.data), s.w, s.h), 0, 0);
    figCache.set(key, cv);
  }
  return cv;
}

/** A soft round glow (the card's magic). */
function glowAt(c: C, x: number, y: number, r: number, rgb: string, a: number): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Himiko (chibi, art/legend.ts): x = centre of the feet, y = feet. Her card glows. */
function himiko(c: C, x: number, y: number, t: number): void {
  const sway = Math.round(2 * Math.sin(t / 700));
  const bob = Math.sin(t / 900) > 0.6 ? -1 : 0;
  glowAt(c, x + 30, y - 66 + bob, 30 + 3 * Math.sin(t / 300), "235,240,255", 0.45);
  c.fillStyle = "rgba(10,6,18,.55)";
  c.beginPath();
  c.ellipse(x, y - 1, 24, 4, 0, 0, Math.PI * 2);
  c.fill();
  c.drawImage(cached(`h${sway}`, () => drawHimiko(sway)), x - 34, y - HIMIKO_H + bob);
}

/** The Demon (chibi, art/legend.ts): x = centre, y = feet. His eyes pulse and the cape moves. */
function demon(c: C, x: number, y: number, t: number): void {
  const sway = Math.round(2 * Math.sin(t / 800 + 1));
  const glow = Math.sin(t / 200) > 0;
  glowAt(c, x - 36, y - 78, 30 + 3 * Math.sin(t / 260), "255,90,90", 0.32);
  c.fillStyle = "rgba(10,6,18,.6)";
  c.beginPath();
  c.ellipse(x, y - 1, 36, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.drawImage(cached(`d${sway}${glow}`, () => drawDemon(sway, glow)), x - 52, y - DEMON_H + 4);
}

/** Championship arena: giant screen above, two players at the centre, crowd around, stage lights. */
function arena(c: C, t: number): void {
  rect(c, "#0b0916", 0, 0, W, H);
  bands(c, 0, 0, W, 100, ["#0b0916", "#120e26", "#1a1436"]);
  // light beams
  for (let i = 0; i < 6; i++) {
    const x = 30 + i * 64;
    const a = 0.1 + 0.07 * Math.sin(t / 500 + i * 1.3);
    c.fillStyle = `rgba(${i % 2 ? "255,120,190" : "255,220,110"},${a})`;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x - 46, 140);
    c.lineTo(x + 46, 140);
    c.closePath();
    c.fill();
  }
  // truss
  rect(c, "#2a2548", 0, 0, W, 5);
  for (let x = 0; x < W; x += 12) rect(c, "#3a3358", x, 5, 2, 4);
  // giant screen above the players: the game being played
  broadcast(boardCtx, t);
  box(c, 134, 9, 116, 67, "#0e0c1c", "#3a3358");
  c.imageSmoothingEnabled = true;
  c.drawImage(boardCanvas, 136, 11, 112, 63);
  c.imageSmoothingEnabled = false;
  c.fillStyle = "rgba(160,150,255,.07)";
  c.fillRect(110, 9, 164, 120); // glow on the stage
  // stage
  box(c, 92, 128, 200, 9, "#3a3358");
  rect(c, "#1d1936", 92, 137, 200, 7);
  dither(c, "#2a2548", 92, 137, 200, 7);
  box(c, 150, 116, 84, 7, "#8a78d6"); // table
  rect(c, "#5a4aa0", 150, 123, 84, 3);
  // the two finalists, face to face across the table (LaiShi left, Aglom right)
  const breathe = Math.sin(t / 500) > 0.5 ? -1 : 0;
  // a called finalist salutes with the arm away from the opponent (their own arm, raised: art/arena.ts)
  const wave = Math.round(Math.sin(t / 130));
  const saluting = (who: "laishi" | "aglom") => !!cheer && cheer.who === who && cheerRise(t) > 0;
  c.drawImage(cached(saluting("laishi") ? `laishi-up${wave}` : "laishi", () => (saluting("laishi") ? raisedArm(characterFrame(LAISHI_LOOK, "down", 0), "left", wave) : characterFrame(LAISHI_LOOK, "down", 0))), 108, 82 + breathe);
  c.drawImage(cached(saluting("aglom") ? `aglom-up${wave}` : "aglom", () => elderBelly(saluting("aglom") ? raisedArm(characterFrame(AGLOM_LOOK, "down", 0), "right", wave) : characterFrame(AGLOM_LOOK, "down", 0))), 244, 82);
  const rise = cheerRise(t);
  // crowd: five rows of people seen from behind, fans of each finalist on their side, arms up in a wave
  const talkers: [number, number, string, number][] = [];
  for (let row = 0; row < 5; row++) {
    const y = 148 + row * 14;
    rect(c, row % 2 ? "#0f0c1e" : "#14102a", 0, y + 12, W, 20);
    for (let x = ((row * 7) % SEAT_W) - 6, k = 0; x < W; x += SEAT_W + 2, k++) {
      const seat = row * 100 + k;
      const side = x < 120 ? -1 : x > 252 ? 1 : 0;
      const fanKey = row === 1 && k === 6 ? "hey" : row === 2 && k === 21 ? "coucou" : "";
      const fan = fanKey && fanSay && fanSay.which === fanKey && t - fanSay.at < FAN_MS ? FAN_TEXT[fanKey] : "";
      // the called finalist's fans: some raise a heart sign (blue for LaiShi, grey for Aglom), many more cheer
      const mine = !!cheer && ((cheer.who === "laishi" && x < 190) || (cheer.who === "aglom" && x >= 190));
      const ev = mine && rnd(seat * 5 + 3) > 0.88 ? { heart: cheer!.who === "laishi" ? "#3a64e8" : "#8a929c", board: cheer!.who === "laishi" ? "#e6f0ff" : "#eef0f4", rise: cheerRise(t) } : undefined;
      const up = !!fan || (mine && rise > 0 && rnd(seat * 7) > 0.5) || Math.sin(t / 520 - x / 38 + row * 0.7) > 0.8 || rnd(seat * 3) > 0.93;
      spectator(c, x, y, seat, side, up, t, ev);
      if (fan) talkers.push([x + 8, y - 9, fan, row]);
    }
    c.fillStyle = `rgba(10,6,24,${0.5 - row * 0.12})`;
    c.fillRect(0, y - 9, W, 34);
  }
  // two fans talk to the camera ("I'm on TV"): bubbles only, no sound; they come and go
  for (const [x, y, text] of talkers) speechBubble(c, x, y - 2, text);
  c.fillStyle = "rgba(255,255,255,.04)";
  c.fillRect(0, 0, W, H);
}

/** What the giant screen above the players shows: the card game being played (board, king bars). */
function broadcast(c: C, t: number): void {
  bands(c, 0, 0, W, H, ["#0e0b20", "#140f2c", "#1a1436"]);
  rect(c, "#d9486c", 0, 0, W, 16);
  c.font = "bold 10px monospace";
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillStyle = "#fff";
  c.fillText("CHAMPIONNAT DU MONDE · FINALE", 8, 8);
  rect(c, Math.floor(t / 500) % 2 ? "#ff3030" : "#901818", 340, 5, 6, 6);
  c.fillText("LIVE", 350, 8);
  const x0 = 22;
  const sw = 38;
  const gap = 4;
  const step = Math.floor(t / 700) % 7;
  const phase = Math.floor(t / 4000);
  for (const [side, y] of [[0, 34], [1, 100]] as const) {
    for (let k = 0; k < 7; k++) {
      const x = x0 + k * (sw + gap);
      rect(c, "#241c3e", x, y, sw, 48);
      const occ = rnd(k + side * 7 + phase * 3) > 0.3;
      if (!occ) continue;
      const hue = side ? ["#d9486c", "#e8587a"] : ["#5a8ad6", "#7aa4e8"];
      const hit = side === 1 && k === step;
      box(c, x + 3, y + 3, sw - 6, 42, hue[hit ? 1 : 0], "#0a0612");
      rect(c, "#0a0612", x + 8, y + 9, sw - 16, 16); // art
      rect(c, side ? "#ffd24a" : "#cfe0ff", x + 11, y + 12, 6, 10);
      rect(c, "#3ad06a", x + 6, y + 40, Math.max(4, (sw - 12) * (0.4 + 0.6 * rnd(k * 5 + phase))), 3); // hp
      if (hit) {
        rect(c, "#ffd24a", x + sw / 2 - 1, y - 14, 3, 14); // the attack goes up
        rect(c, "#ffffff", x + sw / 2 - 3, y - 18, 7, 4);
      }
    }
  }
  // kings' health
  const hp = 0.85 - ((t / 24000) % 1) * 0.4;
  c.font = "bold 9px monospace";
  c.fillStyle = "#cfe0ff";
  c.fillText("LAISHI", x0, 24);
  rect(c, "#0a0612", x0 + 70, 20, 120, 8);
  rect(c, "#5a8ad6", x0 + 71, 21, 118 * (1.05 - hp * 0.6), 6);
  c.fillStyle = "#ffd24a";
  c.fillText("AGLOM", x0, 160);
  rect(c, "#0a0612", x0 + 70, 156, 120, 8);
  rect(c, "#e8587a", x0 + 71, 157, 118 * hp, 6);
  // lower band
  rect(c, "#d9486c", 0, 176, W, 22);
  rect(c, "#14102a", 0, 198, W, 18);
  c.font = "bold 10px monospace";
  c.fillStyle = "#fff";
  c.fillText("FINALE · TOUR 7 · TITRE EN JEU", 10, 187);
  c.fillStyle = "#ffd24a";
  c.fillText("AGLOM  ★ ★ ★", 10, 207);
}

// The game shown on the giant screen is drawn on its own canvas first.
const boardCanvas = document.createElement("canvas");
boardCanvas.width = W;
boardCanvas.height = H;
const boardCtx = boardCanvas.getContext("2d")!;

// The arena is drawn once per frame on a separate canvas so the TV can show it.
const arenaCanvas = document.createElement("canvas");
arenaCanvas.width = W;
arenaCanvas.height = H;
const arenaCtx = arenaCanvas.getContext("2d")!;

/** The living room: a TV showing the arena, a sofa with the player from behind, Mum standing at the right. `p` = camera pull-back 0..1. */
const TV = { x: 128, y: 62, w: 128, h: 72 };
function room(c: C, t: number, p: number): void {
  arena(arenaCtx, t);
  const s = 3 - 2 * p; // from "screen fills the view" (x3) to the whole room (x1)
  const cx = TV.x + TV.w / 2;
  const cy = TV.y + TV.h / 2;
  const k = 1 - p;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  rect(c, "#100c1c", 0, 0, W, H);
  c.translate(k * (W / 2 - s * cx) + (1 - k) * 0, k * (H / 2 - s * cy));
  c.scale(s, s);
  // wall and floor
  bands(c, 0, 0, W, 150, ["#2a2040", "#2e2446", "#322849", "#372c4e"]);
  for (let x = 0; x < W; x += 24) rect(c, "#261c3a", x, 0, 1, 150); // wallpaper stripes
  rect(c, "#1a1228", 0, 148, W, 3);
  bands(c, 0, 151, W, 65, ["#3a2a2e", "#33252a", "#2c1f26"]);
  for (let x = 0; x < W; x += 32) rect(c, "#241820", x, 151, 1, 65);
  // window with moonlight
  box(c, 10, 40, 52, 62, "#1a1844", "#4a3e6a");
  rect(c, "#4a3e6a", 35, 40, 2, 62);
  rect(c, "#4a3e6a", 10, 70, 52, 2);
  disc(c, "#f4e8c8", 24, 56, 6);
  // framed card on the wall
  box(c, 300, 44, 22, 30, "#6a4a30", "#2a1a10");
  rect(c, "#d9486c", 303, 47, 16, 24);
  rect(c, "#ffd24a", 308, 54, 6, 8);
  // TV set + stand
  box(c, TV.x - 8, TV.y - 8, TV.w + 16, TV.h + 16, "#241c3a", "#0a0612");
  box(c, 156, 142, 72, 8, "#4a3a2e", "#1a0f0a");
  rect(c, "#1a0f0a", 160, 150, 4, 10);
  rect(c, "#1a0f0a", 220, 150, 4, 10);
  c.imageSmoothingEnabled = false;
  c.drawImage(arenaCanvas, TV.x, TV.y, TV.w, TV.h);
  for (let y = TV.y; y < TV.y + TV.h; y += 2) {
    c.fillStyle = "rgba(0,0,0,.16)";
    c.fillRect(TV.x, y, TV.w, 1);
  }
  c.fillStyle = "rgba(190,180,255,.08)";
  c.fillRect(0, 0, W, 150); // TV glow
  // ticker under the picture: the champion's record comes from the TV
  c.font = "8px monospace";
  c.textBaseline = "middle";
  rect(c, "#d9486c", TV.x, TV.y + TV.h - 12, TV.w, 12);
  c.fillStyle = "#fff";
  const msg = "  AGLOM · 3 TITRES CONSÉCUTIFS · 10 TITRES AU PALMARÈS · ";
  const off = (t / 40) % (msg.length * 5);
  c.save();
  c.beginPath();
  c.rect(TV.x, TV.y + TV.h - 12, TV.w, 12);
  c.clip();
  c.fillText(msg + msg + msg, TV.x - off, TV.y + TV.h - 5);
  c.restore();
  // the sofa seen from behind (Romain, 2026-12-13): someone lies on it under a blanket. The shape of the body rises above the back
  // (knees, hips, shoulder), the hair shows on a cushion at the right end, and the feet come out at the left end, resting on the armrest.
  const me = playerLook ?? defaultLook("m");
  const skin = SKINS[me.skin] ?? SKINS[0];
  const trousers = BOTTOM_COLORS[me.bottom] ?? BOTTOM_COLORS[0];
  box(c, 120, 164, 144, 36, "#5a2e44", "#1a0a12");
  box(c, 114, 158, 156, 20, "#6e3a54", "#1a0a12");
  dither(c, "#8a4a68", 114, 158, 156, 6);
  box(c, 100, 166, 16, 38, "#7a4260", "#1a0a12"); // armrests
  box(c, 268, 166, 16, 38, "#7a4260", "#1a0a12");
  // cushion and the back of the head (hair of the created player) at the right end
  box(c, 232, 154, 36, 12, "#d8c8e8", "#1a0a12");
  dither(c, "#f0e8fa", 234, 156, 14, 3);
  const hair = HAIR_COLORS[me.hairColor] ?? HAIR_COLORS[0];
  const head = new Surface(30, 20);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 30; x++) if (((x - 15) / 14) ** 2 + ((y - 14) / 12) ** 2 <= 1) head.set(x, y, y < 7 ? shade(hair, 1.15) : x > 24 ? shade(hair, 0.8) : hair);
  head.outline("#1a0a12");
  c.drawImage(cached(`head${hair}`, () => head), 236, 140);
  // the legs, then the blanket over their start: the player's own trousers (or bare legs for shorts / skirts), socks, shoes; the feet wiggle
  const wiggle = Math.sin(t / 420) > 0.35 ? -1 : 0;
  const leg = (y: number, far: boolean, foot: number): void => {
    const k = far ? 0.8 : 1;
    const legCol = shade(me.bottomStyle === 0 ? trousers : skin, k);
    box(c, 64, y, 54, 8, legCol);
    rect(c, shade(legCol, 1.18), 66, y, 50, 1); // light on top
    rect(c, shade(legCol, 0.78), 66, y + 7, 50, 1); // shadow under
    if (me.bottomStyle === 1) rect(c, shade(trousers, k), 100, y, 18, 8); // shorts: trousers only on the thigh
    rect(c, shade("#f6f1ea", k), 64, y, 7, 8); // sock
    box(c, 54, y - 5 + foot, 12, 13, shade("#3a3346", k)); // shoe, toe up
    rect(c, shade("#6a6078", k), 55, y - 4 + foot, 5, 1);
  };
  leg(150, true, wiggle);
  leg(158, false, 0);
  // the blanket: a lump with the knees, the hips and the shoulder, from the feet to the cushion
  const ridge: [number, number][] = [[112, 158], [124, 150], [140, 147], [158, 152], [180, 154], [204, 150], [222, 147], [236, 153]];
  const topAt = (x: number): number => {
    for (let i = 1; i < ridge.length; i++) {
      if (x <= ridge[i][0]) {
        const [x0, y0] = ridge[i - 1];
        const [x1, y1] = ridge[i];
        return Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
      }
    }
    return ridge[ridge.length - 1][1];
  };
  for (let x = 112; x <= 238; x++) {
    const y0 = topAt(x);
    const bottom = 172 + (x % 17 < 4 ? 3 : 0); // the hem hangs unevenly over the back
    rect(c, "#0a1020", x, y0 - 1, 1, 1);
    rect(c, "#3a5a8a", x, y0, 1, bottom - y0);
    rect(c, "#5a82bc", x, y0, 1, 2); // light on the ridge
    if ((x + 3) % 14 < 2) rect(c, "#2e4a74", x, y0 + 3, 1, bottom - y0 - 3); // folds
    rect(c, "#2e4a74", x, bottom - 3, 1, 3); // shadow at the hem
  }
  rect(c, "#0a1020", 112, 158, 1, 15);
  rect(c, "#0a1020", 239, 153, 1, 20);
  rect(c, "#0a1020", 112, 173, 127, 1);
  // Mum, drawn like in the game (same character as the world: bun, purple blouse, pink apron), twice as big
  c.drawImage(cached("mom", () => characterFrame(NPC_LOOKS.mom, "down", 0).scale2x()), 281, 76);
  c.restore();
}

const DRAW: Record<Exclude<Scene, "room">, (c: C, t: number) => void> = { legend, arena, tv: (c, t) => room(c, t, 0) };

// ------------------------------------------------------------------ optional hand-made art
const artCache: Partial<Record<Scene, HTMLImageElement | null>> = {};
function art(scene: Scene): HTMLImageElement | null {
  if (!(scene in artCache)) {
    artCache[scene] = null;
    const img = new Image();
    img.onload = () => (artCache[scene] = img);
    img.src = `${import.meta.env.BASE_URL}art/${scene}.png`;
  }
  return artCache[scene] ?? null;
}

// ------------------------------------------------------------------ player
/** Plays the cinematic inside `host`; calls `done` once (end or skip). Returns a function that stops it. */
export function playCinematic(host: HTMLElement, done: () => void, askLook?: (box: HTMLElement, resume: (look: Look) => void) => void): () => void {
  cheer = null;
  playerLook = null;
  fanSay = null;
  host.innerHTML = `<div class="cine">
    <canvas width="${W}" height="${H}"></canvas>
    <div class="cine-text"><b></b><p></p><i>▶</i></div>
    <div class="cine-choice hidden"></div>
    <button class="cine-skip" type="button">Tout passer ▸▸ <small>(Échap)</small></button>
    <div class="cine-hint">Entrée / clic : suite</div>
    <div class="cine-fade"></div>
    <div class="cine-creator hidden"></div>
  </div>`;
  const q = <T extends HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const c = q<HTMLCanvasElement>("canvas").getContext("2d")!;
  c.imageSmoothingEnabled = false;
  const who = q("b");
  const line = q(".cine-text p");
  const arrow = q(".cine-text i");
  const box_ = q(".cine-text");
  const fade = q(".cine-fade");
  const choiceEl = q(".cine-choice");
  const creatorEl = q(".cine-creator");
  /** The creator is open: the cinematic waits (keys and clicks belong to the creator). */
  let waiting = false;
  let created = false;
  let doneAt = 0;

  let finished = false;
  let raf = 0;
  let i = 0;
  let text = BEATS[0].text;
  let speaker: Who = BEATS[0].who;
  let beatStart = 0;
  let scene: Scene = BEATS[0].scene;
  let sceneStart = 0;
  let zoomStart = 0;
  let choosing: Beat["choice"] | null = null;
  let afterReply = false;
  let ending = 0;
  /** The living text of the current line (letters typed one by one, tone by tone). */
  let typing: Typing | null = null;
  let started = false;
  /** The moment a text-less beat moves on by itself. */
  let holdUntil = 0;

  const typedAll = () => started && (!typing || typing.done());
  const voiceFor = (w: Who): Voice => (w === "narrator" ? { tone: "solemn", pitch: 0.8 } : w === "commentator1" ? { tone: "cheer", pitch: 1.22 } : w === "commentator2" ? { tone: "calm", pitch: 0.78 } : voiceOf(w));

  const finish = () => {
    if (finished) return;
    finished = true;
    typing?.stop();
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey, true);
    done();
  };

  function setBeat(now: number): void {
    const b = BEATS[i];
    if (b.scene !== scene) {
      const fromTv = scene === "tv" && b.scene === "room";
      scene = b.scene;
      sceneStart = now;
      if (b.scene !== "legend") silenceMusic(); // only Himiko against the Demon has music (Romain, 2026-12-12)
      if (fromTv) zoomStart = now;
    }
    text = b.text;
    speaker = b.who;
    if (b.cheer) cheer = { who: b.cheer, at: now };
    if (b.bubble) fanSay = { which: b.bubble, at: now };
    beatStart = fromZoomWait(now) ? now + ZOOM_MS : now;
    typing?.stop();
    started = false;
    typing = null;
    doneAt = 0;
    holdUntil = b.hold && !b.text ? beatStart + b.hold : 0;
  }
  /** The first line of the room waits for the camera to finish pulling back. */
  const fromZoomWait = (now: number) => scene === "room" && zoomStart === now;

  function next(now: number): void {
    if (choosing || ending || waiting) return;
    if (now < beatStart) return; // the camera is still moving
    if (!typedAll()) {
      typing?.skip(); // first press completes the line
      return;
    }
    if (afterReply) {
      ending = now;
      return;
    }
    const b = BEATS[i];
    if (b.choice) {
      choosing = b.choice;
      choiceEl.classList.remove("hidden");
      choiceEl.innerHTML = b.choice.map((o, k) => `<button data-k="${k}">${o.label}</button>`).join("");
      return;
    }
    i++;
    if (i >= BEATS.length) ending = now;
    else setBeat(now);
  }

  const onKey = (e: KeyboardEvent) => {
    if (waiting) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation(); // Esc skips, it does not open the game menu
      finish();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      next(performance.now());
    }
  };
  window.addEventListener("keydown", onKey, true);
  q(".cine-skip").addEventListener("click", (e) => {
    e.stopPropagation();
    finish();
  });
  choiceEl.addEventListener("click", (e) => {
    e.stopPropagation();
    const k = (e.target as HTMLElement).closest<HTMLElement>("[data-k]")?.dataset.k;
    if (k === undefined || !choosing) return;
    const reply = choosing[Number(k)].reply;
    choosing = null;
    choiceEl.classList.add("hidden");
    if (reply) {
      text = reply[0];
      beatStart = performance.now();
      typing?.stop();
      started = false;
      afterReply = true;
    } else ending = performance.now();
  });
  q(".cine").addEventListener("click", () => next(performance.now()));

  function frame(now: number): void {
    if (finished) return;
    if (!beatStart) {
      beatStart = sceneStart = now;
      if (BEATS[0].hold && !BEATS[0].text) holdUntil = now + BEATS[0].hold;
    }
    const zooming = zoomStart > 0 && now - zoomStart < ZOOM_MS;
    if (!started && now >= beatStart && !zooming) {
      started = true;
      typing = text ? typeInto(line, text, voiceFor(speaker)) : null;
    }
    if (typedAll() && !doneAt) doneAt = now;
    if (askLook && !created && !waiting && !ending && BEATS[i]?.create && doneAt && now - doneAt > 700) {
      // Mum says she wanted to see the player: now the player appears, so the character creator opens
      created = true;
      waiting = true;
      creatorEl.classList.remove("hidden");
      askLook(creatorEl, (look) => {
        playerLook = look;
        waiting = false;
        creatorEl.classList.add("hidden");
        creatorEl.innerHTML = "";
        next(performance.now());
      });
    }
    if (holdUntil && now >= holdUntil && !choosing && !ending) {
      holdUntil = 0;
      next(now);
    }
    who.textContent = speaker === "narrator" ? "" : speaker === "commentator1" ? "COMMENTATEUR 1" : speaker === "commentator2" ? "COMMENTATEUR 2" : speaker.toUpperCase();
    box_.classList.toggle("shout", speaker === "commentator1" || speaker === "commentator2");
    box_.style.display = zooming || !text ? "none" : "";
    arrow.style.visibility = typedAll() && !!text && !choosing && !ending ? "visible" : "hidden";
    if (ending) {
      fade.style.opacity = String(Math.min(1, (now - ending) / 700));
      if (now - ending > 800) return finish();
    } else {
      // a short dip to black at each scene change, except the pull-back which is a camera move
      const dip = scene === "room" ? 0 : Math.max(0, 1 - (now - sceneStart) / 450);
      fade.style.opacity = String(dip);
    }
    const hand = art(scene);
    if (hand) c.drawImage(hand, 0, 0, W, H);
    else if (scene === "room") room(c, now, zooming ? 1 - Math.pow(1 - (now - zoomStart) / ZOOM_MS, 3) : zoomStart ? 1 : 0);
    else DRAW[scene](c, now);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return finish;
}
