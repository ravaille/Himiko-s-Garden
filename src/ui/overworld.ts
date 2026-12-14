import { advance, choose, fill, start as startScene, type Act, type Output, type PromptKind, type Runner } from "../core/story";
import { DIRS, TILES, challenge, height, interact, move, spotter, visibleNpcs, width, type Dir, type Npc, type WorldEvent, type WorldState } from "../core/world";
import { SCENES } from "../data/scenes";
import { deriveFlags, discover } from "../data/league";
import { MAPS, START } from "../data/world";
import { Surface } from "./art/surface";
import { TILE } from "./art/tiles";
import { drawAlert, paintScene, vignette, type Actor } from "./art/scene";
import { sfx } from "./audio";
import { H_EURO } from "./currency";
import { sentencesForBubbles } from "../core/sentences";
import { NARRATION, THOUGHT, setPlayerSex, typeInto, voiceOf, type Typing } from "./dialogfx";

/** Story texts write "H€"; on screen it is the game's own symbol. */
const euro = (t: string): string => t.split("H€").join(H_EURO);
import { saveStory, story } from "./storystore";

/**
 * Overworld screen: a character walking on tile maps, Pokémon style (docs/design/storytelling/12-world-and-campaign.md).
 * Graphics: code-drawn pixel art at 32 px per tile (ui/art/), drawn at native size and enlarged without smoothing. Rules live in core/world.ts; this file draws and handles input.
 */

const VIEW_W = 15;
const VIEW_H = 11;
const STEP_MS = 150;
const SAVE_KEY = "himiko.world.v1";

export interface WorldHooks {
  /** A trainer's duel starts. Returns an error message when it cannot (e.g. the deck is not valid). */
  duel(npcId: string): string | null;
  openDeck(): void;
  /** The vending machine of packs (free pack and packs by set). */
  openMachine(): void;
  /** A shop (stock of the 20-minute slot, selling). */
  openShop(shopId: string): void;
  /** True while a menu covers the world: input is ignored. */
  paused(): boolean;
  /** A scene needs the game to do something (card choice, scripted duel...). Call `resume` when it is over; for a duel, the world is left and the scene resumes when it is mounted again. Returns an error message when it cannot. */
  prompt(kind: PromptKind, arg: string | undefined, resume: () => void): string | null;
}

// ------------------------------------------------------------------ saved state

function loadState(): WorldState {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null") as WorldState | null;
    if (s && MAPS[s.map] && Array.isArray(s.defeated) && s.dir in DIRS) {
      const m = MAPS[s.map];
      const ok = m.rows[s.y]?.[s.x] !== undefined && !!TILES[m.rows[s.y][s.x]]?.walkable;
      if (ok) return { ...s, flags: story.flags };
    }
  } catch {
    /* corrupt save: start over */
  }
  return { ...START, defeated: [], flags: story.flags };
}

let state: WorldState = loadState();

// Dev only: lets scripts/playthrough.mjs read the position and the maps (not shipped in the production build).
if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__himiko = { get state() { return state; }, MAPS, story };

/** Puts the player somewhere (new game, scripted teleport). */
export function placeAt(map: string, x: number, y: number, dir: Dir): void {
  state = { ...state, map, x, y, dir, flags: story.flags };
  save();
}

function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, flags: undefined }));
  } catch {
    /* storage unavailable: progress is simply not kept */
  }
}

/** The player beat this trainer: they will not challenge again. */
export function markDefeated(npcId: string): string | null {
  let gift: string | null = null;
  if (!state.defeated.includes(npcId)) {
    state.defeated.push(npcId);
    story.flags.duelsWon = ((story.flags.duelsWon as number) || 0) + 1;
    if (story.flags.momGift && !story.flags.momCheck && (story.flags.duelsWon as number) >= 2 && !story.objective?.includes("Maman")) {
      story.objective = "Maman voudrait te parler : rentre à la maison.";
    }
    const reward = Object.values(MAPS).flatMap((m) => m.npcs).find((n) => n.id === npcId)?.reward;
    if (reward) {
      story.money += reward;
      saveStory();
      gift = `Tu reçois ${reward}${H_EURO} !`;
    }
  }
  save();
  return gift;
}

/** Moves the player to a station of the tram (from the phone). */
export function teleportTo(map: string, x: number, y: number, dir: Dir): void {
  placeAt(map, x, y, dir);
  discover(story.flags, map);
  deriveFlags(story.flags);
  saveStory();
  fadeStart = performance.now();
  titleUntil = fadeStart + 2200;
}

export const worldState = (): WorldState => state;

// ------------------------------------------------------------------ runtime (only while mounted)

interface Dialog {
  speaker?: string;
  lines: string[];
  i: number;
  then?: WorldEvent;
  /** Scripted choice: the options shown instead of "next", and which one is highlighted. */
  choice?: { out: Extract<Output, { t: "choice" }>; sel: number };
  /** Scripted line: when it is over, the scene goes on. */
  scripted?: boolean;
}

/** The scene being played (it survives leaving the world for a duel). */
let script: { runner: Runner; waitingDuel: boolean } | null = null;
/** The line shown above the options of a choice: the last thing said. */
let lastSaid = "";
let lastSaidWho: string | undefined;

let hooks: WorldHooks;
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;
let dialogEl: HTMLElement;
let bubbleEl: HTMLElement;
/** The line being typed, and the map tile of the character whose bubble shows it. */
let typing: Typing | null = null;
let bubbleAt: { x: number; y: number } | null = null;
let lastCam = { cx: 0, cy: 0 };
/** Scripted positions of NPCs while a scene moves them (the data positions come back when the scene ends). */
const npcPose = new Map<string, { x: number; y: number; fx: number; fy: number; start: number; dir: Dir }>();
let toastEl: HTMLElement;
let toastTimer = 0;
let titleEl: HTMLElement;
let raf = 0;
let mounted = false;
let cleanup: (() => void)[] = [];

let dialog: Dialog | null = null;
let anim: { fx: number; fy: number; start: number } | null = null;
/** Alternates the walking frame from one step to the next. */
let stepParity = 0;
let surface: Surface;
let image: ImageData;
let alert: { npc: Npc; until: number } | null = null;
let fadeStart = 0;
let titleUntil = 0;
let lastHud = "";
let hudEl: HTMLElement;
const held: Dir[] = [];

const KEYS: Record<string, Dir> = {
  ArrowUp: "up", z: "up", w: "up",
  ArrowDown: "down", s: "down",
  ArrowLeft: "left", q: "left", a: "left",
  ArrowRight: "right", d: "right",
};

const busy = () => !!dialog || !!alert || !!anim || !!script || hooks.paused();

export function mountWorld(stage: HTMLElement, h: WorldHooks): void {
  unmountWorld();
  hooks = h;
  stage.innerHTML = `<div class="world">
    <canvas width="${VIEW_W * TILE}" height="${VIEW_H * TILE}"></canvas>
    <div class="maptitle"></div>
    <div class="hud"></div>
    <div class="cut hidden"></div>
    <div class="dlg hidden"></div>
    <div class="bubble hidden"></div>
    <div class="toast"></div>
    <div class="pad">
      <div class="dpad">
        <button data-dir="up">▲</button><button data-dir="left">◀</button><button data-dir="right">▶</button><button data-dir="down">▼</button>
      </div>
      <button class="abtn" data-do="action">A</button>
    </div>
    <p class="muted hint">Flèches / ZQSD : marcher · Entrée / Espace / E : parler ou lire · Échap : menu</p>
  </div>`;
  canvas = stage.querySelector("canvas")!;
  ctx = canvas.getContext("2d")!;
  surface = new Surface(canvas.width, canvas.height);
  image = ctx.createImageData(canvas.width, canvas.height);
  dialogEl = stage.querySelector(".dlg")!;
  bubbleEl = stage.querySelector(".bubble")!;
  toastEl = stage.querySelector(".toast")!;
  bubbleEl.addEventListener("click", () => action());
  titleEl = stage.querySelector(".maptitle")!;
  hudEl = stage.querySelector(".hud")!;
  lastHud = "";
  held.length = 0;
  dialog = null;
  anim = null;
  alert = null;
  titleUntil = performance.now() + 2200;
  fadeStart = performance.now();

  const down = (e: KeyboardEvent) => {
    if (hooks.paused()) return;
    const d = KEYS[e.key] ?? KEYS[e.key.toLowerCase()];
    if (dialog?.choice) {
      const c = dialog.choice;
      if (d === "up" || d === "down") {
        e.preventDefault();
        c.sel = (c.sel + (d === "down" ? 1 : c.out.options.length - 1)) % c.out.options.length;
        showDialog();
      } else if (e.key >= "1" && e.key <= "9" && Number(e.key) <= c.out.options.length) pickOption(Number(e.key) - 1);
      if (d) return; // arrows move the highlight, not the character
    }
    if (d) {
      e.preventDefault();
      if (!held.includes(d)) held.push(d);
    } else if (e.key === "Enter" || e.key === " " || e.key.toLowerCase() === "e") {
      e.preventDefault();
      if (!e.repeat) action();
    }
  };
  const up = (e: KeyboardEvent) => {
    const d = KEYS[e.key] ?? KEYS[e.key.toLowerCase()];
    if (d) held.splice(0, held.length, ...held.filter((x) => x !== d));
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  cleanup.push(() => window.removeEventListener("keydown", down), () => window.removeEventListener("keyup", up));

  // touch / mouse pad
  stage.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((b) => {
    const dir = b.dataset.dir as Dir;
    const press = (e: Event) => {
      e.preventDefault();
      if (!held.includes(dir)) held.push(dir);
    };
    const release = () => held.splice(0, held.length, ...held.filter((x) => x !== dir));
    b.addEventListener("pointerdown", press);
    b.addEventListener("pointerup", release);
    b.addEventListener("pointerleave", release);
    b.addEventListener("pointercancel", release);
  });
  stage.querySelector<HTMLButtonElement>("[data-do=action]")!.addEventListener("click", () => {
    if (!hooks.paused()) action();
  });
  dialogEl.addEventListener("click", (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>("[data-opt]")?.dataset.opt;
    if (k !== undefined) pickOption(Number(k));
    else action();
  });

  mounted = true;
  discover(story.flags, state.map);
  deriveFlags(story.flags);
  if (script?.waitingDuel) {
    script.waitingDuel = false; // back from the duel: the scene goes on
    stepScript();
  }
  raf = requestAnimationFrame(frame);
  if (story.flags.adventure && !story.flags.wakeSeen && !script) {
    story.flags.wakeSeen = true;
    saveStory();
    playScene("wake");
  }
}

export function unmountWorld(): void {
  mounted = false;
  typing?.stop();
  typing = null;
  cancelAnimationFrame(raf);
  for (const fn of cleanup) fn();
  cleanup = [];
  held.length = 0;
}

// ------------------------------------------------------------------ logic glue

function action(): void {
  if (dialog?.choice) return pickOption(dialog.choice.sel);
  if (dialog) return advanceDialog();
  if (busy()) return;
  const ev = interact(MAPS, state);
  if (ev) runEvent(ev);
}

function runEvent(ev: WorldEvent): void {
  switch (ev.type) {
    case "dialog":
      dialog = { speaker: ev.speaker, lines: ev.lines.flatMap(sentencesForBubbles), i: 0, then: ev.then };
      showDialog();
      return;
    case "script":
      playScene(ev.id);
      return;
    case "duel": {
      const err = hooks.duel(ev.npcId);
      if (err) runEvent({ type: "dialog", lines: [err] });
      return;
    }
    case "openDeck":
      hooks.openDeck();
      return;
    case "shop":
      hooks.openShop(state.map);
      return;
    case "vending":
      hooks.openMachine();
      return;
  }
}

/** Where a character's speech bubble points: the tile of the NPC with that name, or of the player. Null: no one on screen (narration box). */
function anchorFor(speaker?: string): { x: number; y: number } | null {
  if (!speaker) return null;
  if (speaker === story.name) return { x: state.x, y: state.y };
  // several characters can share a name ("Employé"): the closest one to the player is the one who is talking
  const dist = (o: { x: number; y: number }) => Math.abs(o.x - state.x) + Math.abs(o.y - state.y);
  const n = visibleNpcs(MAPS[state.map], story.flags)
    .map((o) => ({ ...o, ...(npcPose.get(o.id) ?? {}) }))
    .filter((o) => o.name === speaker && o.kind !== "sign")
    .sort((p, q) => dist(p) - dist(q))[0];
  return n ? { x: n.x, y: n.y } : null;
}

/** A thought of the hero is written "(like this)": it gets a white cloud above the player. */
const isThought = (speaker: string | undefined, text: string): boolean => !speaker && /^\(.*\)$/s.test(text.trim());

/** Shows a line in a bubble above `at` (a speech bubble, or a thought cloud). */
function showBubble(at: { x: number; y: number }, text: string, who: string | undefined, arrow: string, thought: boolean, instant = false): void {
  dialogEl.classList.add("hidden");
  bubbleEl.classList.remove("hidden");
  bubbleEl.classList.toggle("thought", thought);
  bubbleEl.innerHTML = `${who && !thought ? `<div class="bname">${who}</div>` : ""}<div class="btext"></div><i class="next">${arrow}</i><span class="tail"></span>`;
  bubbleAt = at;
  setPlayerSex(story.look.sex);
  const voice = thought ? THOUGHT : voiceOf(who);
  typing = typeInto(bubbleEl.querySelector<HTMLElement>(".btext")!, thought ? text.trim().slice(1, -1) : text, voice, undefined, instant);
  placeBubble();
}

function showDialog(): void {
  typing?.stop();
  typing = null;
  bubbleAt = null;
  if (!dialog) {
    dialogEl.classList.add("hidden");
    bubbleEl.classList.add("hidden");
    return;
  }
  if (dialog.choice) {
    // the question stays in its bubble (already typed: shown at once); only the options sit in the box at the bottom
    const c = dialog.choice;
    const q = dialog.lines[0];
    const at = thoughtOrSpeechAnchor(lastSaidWho, q);
    if (at) showBubble(at.at, q, lastSaidWho, "", at.thought, true);
    else bubbleEl.classList.add("hidden");
    dialogEl.classList.remove("hidden");
    dialogEl.innerHTML = `${at ? "" : `<p>${euro(q)}</p>`}<div class="opts">${c.out.options
      .map((o, k) => `<button data-opt="${k}" class="${k === c.sel ? "sel" : ""}">${k + 1}. ${o.label}</button>`)
      .join("")}</div>`;
    return;
  }
  const last = dialog.i === dialog.lines.length - 1;
  const arrow = last && !dialog.then && !dialog.scripted ? "■" : "▶";
  const text = dialog.lines[dialog.i];
  const at = thoughtOrSpeechAnchor(dialog.speaker, text);
  if (at) return showBubble(at.at, text, dialog.speaker, arrow, at.thought);
  // narration (or a voice from off screen): the box at the bottom
  bubbleEl.classList.add("hidden");
  dialogEl.classList.remove("hidden");
  dialogEl.innerHTML = `${dialog.speaker ? `<b>${dialog.speaker}</b>` : ""}<p></p><i>${arrow}</i>`;
  setPlayerSex(story.look.sex);
  typing = typeInto(dialogEl.querySelector<HTMLElement>("p")!, text, dialog.speaker ? voiceOf(dialog.speaker) : NARRATION);
}

function thoughtOrSpeechAnchor(speaker: string | undefined, text: string): { at: { x: number; y: number }; thought: boolean } | null {
  if (isThought(speaker, text)) return { at: { x: state.x, y: state.y }, thought: true };
  const at = anchorFor(speaker);
  return at ? { at, thought: false } : null;
}

/** Puts the bubble above the character it belongs to (below if there is no room), following the camera. */
function placeBubble(): void {
  if (!bubbleAt || bubbleEl.classList.contains("hidden")) return;
  const sc = canvas.clientWidth / canvas.width;
  const tx = canvas.offsetLeft + (bubbleAt.x - lastCam.cx + 0.5) * TILE * sc;
  const ty = canvas.offsetTop + (bubbleAt.y - lastCam.cy) * TILE * sc;
  const stageW = canvas.offsetLeft * 2 + canvas.clientWidth;
  const w = bubbleEl.offsetWidth;
  const h = bubbleEl.offsetHeight;
  const left = Math.min(Math.max(tx, w / 2 + 8), stageW - w / 2 - 8);
  const above = ty - h - 16 > canvas.offsetTop + 4;
  bubbleEl.style.left = `${left}px`;
  bubbleEl.style.top = `${above ? ty - h - 14 : ty + TILE * sc + 14}px`;
  bubbleEl.classList.toggle("below", !above);
  bubbleEl.style.setProperty("--tail", `${Math.min(Math.max(tx - left + w / 2, 18), w - 18)}px`);
}

function advanceDialog(): void {
  if (!dialog) return;
  if (typing && !typing.done()) return typing.skip(); // first press: the whole line; the next one: the next line
  sfx("blip");
  if (dialog.i < dialog.lines.length - 1) {
    dialog.i++;
    return showDialog();
  }
  const next = dialog.then;
  const scripted = dialog.scripted;
  dialog = null;
  showDialog();
  if (scripted) stepScript();
  else if (next) runEvent(next);
}

// ------------------------------------------------------------------ scripted scenes

function playScene(id: string): void {
  const steps = SCENES[id];
  if (!steps) return runEvent({ type: "dialog", lines: ["..."] });
  script = { runner: startScene(steps), waitingDuel: false };
  stepScript();
}

function endScene(): void {
  script = null;
  npcPose.clear();
  dialog = null;
  showDialog();
  saveStory();
  save();
}

function stepScript(): void {
  if (!script) return;
  const before = story.money;
  deriveFlags(story.flags);
  const out = advance(script.runner, story);
  deriveFlags(story.flags);
  if (story.money > before) sfx("coin");
  saveStory();
  if (!out) return endScene();
  switch (out.t) {
    case "say":
      // one bubble per sentence (rhythm); a choice that follows repeats only the last one
      const pieces = sentencesForBubbles(fill(out.text, story));
      lastSaid = pieces[pieces.length - 1];
      lastSaidWho = out.who;
      dialog = { speaker: out.who, lines: pieces, i: 0, scripted: true };
      return showDialog();
    case "choice":
      dialog = { speaker: undefined, lines: [lastSaid], i: 0, choice: { out, sel: 0 } };
      return showDialog();
    case "cut":
      return runCut(out.text);
    case "prompt":
      return runPrompt(out);
    case "act":
      return runAct(out.act);
  }
}

function showToast(text: string): void {
  toastEl.innerHTML = euro(text);
  toastEl.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 2800);
}

/** The actions of a scene: characters walk, turn, wait; a message pops up. Each one hands back to the scene when it is over. */
function runAct(a: Act): void {
  switch (a.k) {
    case "toast":
      showToast(a.text);
      return stepScript();
    case "place":
      state.x = a.x;
      state.y = a.y;
      state.dir = a.dir;
      anim = null;
      return stepScript();
    case "wait":
      window.setTimeout(() => script && stepScript(), a.ms);
      return;
    case "face":
      if (a.who === "player") state.dir = a.dir;
      else {
        const n = MAPS[state.map].npcs.find((o) => o.id === a.who);
        const p = npcPose.get(a.who);
        if (n) npcPose.set(a.who, { x: p?.x ?? n.x, y: p?.y ?? n.y, fx: p?.x ?? n.x, fy: p?.y ?? n.y, start: 0, dir: a.dir });
      }
      return stepScript();
    case "walk": {
      const steps = a.path.slice();
      const go = (): void => {
        const to = steps.shift();
        if (!to || !script) return stepScript();
        const now = performance.now();
        if (a.who === "player") {
          const dir = dirBetween(state.x, state.y, to[0], to[1], state.dir);
          anim = { fx: state.x, fy: state.y, start: now };
          state.x = to[0];
          state.y = to[1];
          state.dir = dir;
          stepParity ^= 1;
        } else {
          const n = MAPS[state.map].npcs.find((o) => o.id === a.who);
          if (!n) return stepScript();
          const p = npcPose.get(a.who) ?? { x: n.x, y: n.y, fx: n.x, fy: n.y, start: 0, dir: n.dir };
          npcPose.set(a.who, { x: to[0], y: to[1], fx: p.x, fy: p.y, start: now, dir: dirBetween(p.x, p.y, to[0], to[1], p.dir) });
        }
        window.setTimeout(go, STEP_MS);
      };
      return go();
    }
  }
}

function dirBetween(x: number, y: number, tx: number, ty: number, keep: Dir): Dir {
  return tx > x ? "right" : tx < x ? "left" : ty > y ? "down" : ty < y ? "up" : keep;
}

function pickOption(k: number): void {
  if (!script || !dialog?.choice) return;
  const out = dialog.choice.out;
  dialog = null;
  showDialog();
  sfx("choose");
  choose(script.runner, out, k);
  stepScript();
}

function runCut(text?: string): void {
  const el = canvas.parentElement!.querySelector<HTMLElement>(".cut")!;
  el.textContent = text ?? "";
  el.classList.remove("hidden");
  setTimeout(() => {
    el.classList.add("hidden");
    fadeStart = performance.now();
    stepScript();
  }, 1300);
}

function runPrompt(out: Extract<Output, { t: "prompt" }>): void {
  if (out.kind === "teleport") {
    const [map, x, y, dir] = (out.arg ?? "").split(":");
    placeAt(map, Number(x), Number(y), dir as Dir);
    fadeStart = performance.now();
    titleUntil = fadeStart + 2200;
    return stepScript();
  }
  if (out.kind === "duel") {
    if (script) script.waitingDuel = true;
    const err = hooks.prompt("duel", out.arg, () => {});
    if (err && script) {
      script.waitingDuel = false;
      story.flags.lastDuelWon = false;
      stepScript();
    }
    return;
  }
  hooks.prompt(out.kind, out.arg, () => stepScript());
}

/** A duel linked to a scene is over: record the result for the scene that resumes. */
export function sceneDuelResult(won: boolean): void {
  story.flags.lastDuelWon = won;
  saveStory();
}

function step(dir: Dir, now: number): void {
  const before = { x: state.x, y: state.y };
  const r = move(MAPS, state, dir);
  if (r.blocked) return runEvent({ type: "dialog", lines: r.blocked });
  if (!r.moved) return;
  if (r.warped) {
    fadeStart = now;
    titleUntil = now + 2200;
    onArrive(now);
  } else {
    anim = { fx: before.x, fy: before.y, start: now };
    stepParity ^= 1;
  }
}

function onArrive(now: number): void {
  if (state.map === "olga" && story.flags.momCheck) story.flags.olgaChecked = true; // the second quest: checking on Olga
  discover(story.flags, state.map);
  deriveFlags(story.flags);
  saveStory();
  save();
  const npc = spotter(MAPS, state);
  if (npc) alert = { npc, until: now + 700 };
}

// ------------------------------------------------------------------ drawing

function frame(now: number): void {
  if (!mounted) return;
  if (anim && now - anim.start >= STEP_MS) {
    anim = null;
    onArrive(now);
  }
  if (alert && now >= alert.until) {
    const npc = alert.npc;
    alert = null;
    runEvent(challenge(npc));
  }
  if (!mounted) return; // an event (a duel starting...) may have left the world
  if (!busy() && held.length) step(held[held.length - 1], now);
  draw(now);
  if (mounted) raf = requestAnimationFrame(frame);
}

function draw(now: number): void {
  const m = MAPS[state.map];
  const w = width(m);
  const h = height(m);
  // visual position of the player (smooth walking)
  let px = state.x;
  let py = state.y;
  if (anim) {
    const t = Math.min(1, (now - anim.start) / STEP_MS);
    px = anim.fx + (state.x - anim.fx) * t;
    py = anim.fy + (state.y - anim.fy) * t;
  }
  const cam = (p: number, view: number, size: number) => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p + 0.5 - view / 2)));
  const cx = cam(px, VIEW_W, w);
  const cy = cam(py, VIEW_H, h);
  lastCam = { cx, cy };

  const indoors = /#/.test(m.rows[0] ?? "");
  surface.data.fill(0);
  surface.rect(0, 0, surface.w, surface.h, "#0d0b14");
  const actors: Actor[] = visibleNpcs(m, story.flags).map((n) => {
    const p = npcPose.get(n.id);
    if (!p) return { x: n.x, y: n.y, facing: n.dir, frame: 0, look: n.look ?? "villager" };
    const t = Math.min(1, (now - p.start) / STEP_MS);
    return { x: p.fx + (p.x - p.fx) * t, y: p.fy + (p.y - p.fy) * t, facing: p.dir, frame: t < 1 ? 1 + stepParity : 0, look: n.look ?? "villager" };
  });
  actors.push({ x: px, y: py, facing: state.dir, frame: anim ? 1 + stepParity : 0, look: story.look });
  paintScene(surface, m.rows, actors, cx, cy, Math.floor(now / 350) % 4);
  if (alert) drawAlert(surface, Math.round((alert.npc.x - cx) * TILE), Math.round((alert.npc.y - cy) * TILE) - 40);
  vignette(surface, indoors ? 0.16 : 0.2);

  const fade = 1 - Math.min(1, (now - fadeStart) / 260);
  if (fade > 0) surface.rect(0, 0, surface.w, surface.h, `#000000${Math.round(fade * 255).toString(16).padStart(2, "0")}`);
  image.data.set(surface.data);
  ctx.putImageData(image, 0, 0);
  const hud = `${story.objective ? `🎯 ${story.objective}` : ""}<span>${story.money}${H_EURO}</span>`;
  if (hud !== lastHud) {
    lastHud = hud;
    hudEl.innerHTML = hud;
  }
  placeBubble();
  titleEl.textContent = m.name;
  titleEl.classList.toggle("show", now < titleUntil);
}
