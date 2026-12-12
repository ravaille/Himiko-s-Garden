import { H_EURO } from "./currency";
import { syllables } from "../core/syllables";
import { CHAMPIONS, CITIES } from "../data/league";
import { championColor, textColor } from "../data/colors";
import { duckMusic, voiceTick } from "./audio";

/**
 * Living dialogue text (Romain's references: Katana Zero). Letters appear one by one at a rhythm and with a sound that carry the tone
 * (calculator-key bips, a hard "TCH" for anger or for a word to insist on), and move on screen according to the tone.
 *
 * Markup in a line (all optional):
 *  - `<angry>` (calm, cheer, angry, nervous, solemn) switches the tone from that point on, anywhere in the line, so emotions can be mixed;
 *    `</>` goes back to the speaker's own tone; with no tag the speaker's voice applies;
 *  - `{r|word}` colours a word (r red, y yellow, g green, o orange, c cyan, p purple); `{!|word}` insists on it (shake + hard TCH);
 *  - a word in CAPITALS (3 letters or more) is insisted on automatically.
 */

export type Tone = "calm" | "cheer" | "angry" | "nervous" | "solemn";
export interface Voice {
  tone: Tone;
  /** Multiplies the pitch of the sounds (below 1: deep voice). */
  pitch: number;
  /** No sound (narration). */
  silent?: boolean;
  /** The swinging words move syllable by syllable (Olga's signature; the others swing as one block). */
  syllableWave?: boolean;
  /** Volume multiplier (thoughts are quiet). */
  gain?: number;
}

/** DRAFT voices of the speakers (to be corrected by Romain). */
const VOICES: Record<string, Voice> = {
  Olga: { tone: "calm", pitch: 0.8, syllableWave: true },
  Maman: { tone: "calm", pitch: 1.2 },
  "Réo": { tone: "cheer", pitch: 1.1 },
  "Full Crate": { tone: "solemn", pitch: 0.7 },
  "Lucius Confu": { tone: "calm", pitch: 0.9 },
  "Gall Ill laid": { tone: "cheer", pitch: 1.25 },
  "Henri tôtes": { tone: "calm", pitch: 0.85 },
  Pluto: { tone: "calm", pitch: 0.75 },
  Fermier: { tone: "nervous", pitch: 0.9 },
  Xela: { tone: "cheer", pitch: 1.3 },
};
export const NARRATION: Voice = { tone: "calm", pitch: 0.6, silent: true };
/** The hero's thoughts: soft, high little pops. */
export const THOUGHT: Voice = { tone: "calm", pitch: 1.5, gain: 0.45 };
/** Sex of the player: "⟨jeune homme|jeune femme⟩" in a line is read as the first or the second form. */
let playerSex: "m" | "f" = "m";
export const setPlayerSex = (s: "m" | "f"): void => {
  playerSex = s;
};
const agree = (raw: string): string => raw.replace(/⟨([^|⟩]*)|([^⟩]*)⟩/g, (_m, a: string, b: string) => (playerSex === "f" ? b : a));
export const voiceOf = (speaker?: string): Voice => (speaker && VOICES[speaker]) || { tone: "calm", pitch: 1 };

const COLORS: Record<string, string> = { r: "#ff3b3b", y: "#ffe24a", g: "#5dff6a", o: "#ff9a3c", c: "#4de3ff", p: "#c05cff" };

interface Tok {
  ch: string;
  html?: boolean;
  color?: string;
  em?: boolean;
  /** Letters that swing slowly up and down (no impact, no change of sound). */
  wave?: boolean;
  /** Part of a highlighted name or a coloured word: drawn in heavier type. */
  hl?: boolean;
  /** A silent beat (ms) after this letter (`<pause>`). */
  pauseAfter?: number;
  tone: Tone;
  /** Speed of the letters: 1 normal, below 1 faster (`<fast>`), above 1 slower (`<slow>`). */
  pace: number;
}

/** Important characters and their cities are shown in the colour of their archetype wherever they are named (Romain, 2026-12-12). */
let terms: { term: string; color: string }[] | null = null;
function highlightTerms(): { term: string; color: string }[] {
  if (terms) return terms;
  const list: { term: string; color: string }[] = [];
  for (const c of CHAMPIONS) {
    const color = textColor(championColor(c.archetype));
    list.push({ term: c.name.toLowerCase(), color });
    const city = CITIES.find((x) => x.id === c.city);
    if (city && city.short !== "Campagne") list.push({ term: city.short.toLowerCase(), color });
  }
  terms = list.sort((a, b) => b.term.length - a.term.length);
  return terms;
}
/** Cuts a plain text into pieces: the names to highlight (with their colour) and the rest. */
function highlight(s: string): { text: string; color?: string }[] {
  const low = s.toLowerCase();
  const out: { text: string; color?: string }[] = [];
  let from = 0;
  let i = 0;
  while (i < s.length) {
    const hit = (i === 0 || s[i - 1].toLowerCase() === s[i - 1].toUpperCase()) && highlightTerms().find((t) => low.startsWith(t.term, i));
    if (hit) {
      if (i > from) out.push({ text: s.slice(from, i) });
      out.push({ text: s.slice(i, i + hit.term.length), color: hit.color });
      i += hit.term.length;
      from = i;
    } else i++;
  }
  if (from < s.length) out.push({ text: s.slice(from) });
  return out;
}

/** A mark's code: a colour (letter r y g o c p, or #rrggbb) and/or ! (insist) and/or ~ (wave): {g!|doucement}, {~|Hehe}, {#8a929c|Confu}. */
function markStyle(spec: string): { color?: string; em?: boolean; wave?: boolean } {
  let color: string | undefined;
  let rest = spec;
  if (spec.startsWith("#")) {
    color = spec.slice(0, 7);
    rest = spec.slice(7);
  } else if (spec[0] in COLORS) {
    color = COLORS[spec[0]];
    rest = spec.slice(1);
  }
  return { color, em: rest.includes("!") || undefined, wave: rest.includes("~") || undefined };
}

export function parseLine(raw: string, base: Tone): { tone: Tone; toks: Tok[] } {
  const toks: Tok[] = [];
  let tone = base;
  let pace = 1;
  const plain = (text: string, color?: string, em?: boolean, wave?: boolean): void => {
    if (color || em || wave) return emit(text, color, em, wave);
    for (const p of highlight(text)) emit(p.text, p.color, em, wave);
  };
  const emit = (s: string, color?: string, em?: boolean, wave?: boolean): void => {
    // a word in capitals (with its elisions: C'EST, L'AMOUR) of 3 letters or more is insisted on as a whole
    const re = /H€|[A-ZÀ-ÖØ-Þ]+(?:['’][A-ZÀ-ÖØ-Þ]+)*|[^]/gu;
    let t: RegExpExecArray | null;
    while ((t = re.exec(s))) {
      if (t[0] === "H€") toks.push({ ch: H_EURO, html: true, color, em, wave, tone, pace, hl: !!color });
      else if (t[0].replace(/['’]/g, "").length >= 3 && /[A-ZÀ-ÖØ-Þ]/u.test(t[0])) for (const c of t[0]) toks.push({ ch: c, color, em: true, wave, tone, pace, hl: !!color });
      else if (t[0].length > 1) for (const c of t[0]) toks.push({ ch: c, color, em, wave, tone, pace, hl: !!color });
      else toks.push({ ch: t[0], color, em, wave, tone, pace, hl: !!color });
    }
  };
    const marks = new RegExp("[{]([^|}]+)[|]([^}]*)[}]", "g");
  const segment = (s: string): void => {
    let last = 0;
    let k: RegExpExecArray | null;
    marks.lastIndex = 0;
    while ((k = marks.exec(s))) {
      plain(s.slice(last, k.index));
      const st = markStyle(k[1]);
      plain(k[2], st.color, st.em, st.wave);
      last = k.index + k[0].length;
    }
    plain(s.slice(last));
  };
  const tags = new RegExp("<(calm|cheer|angry|nervous|solemn|fast|slow|pause|/)>", "g");
  let from = 0;
  let m: RegExpExecArray | null;
  while ((m = tags.exec(raw))) {
    segment(raw.slice(from, m.index));
    if (m[1] === "pause") {
      const prev = toks[toks.length - 1];
      if (prev) prev.pauseAfter = (prev.pauseAfter ?? 0) + 300;
    } else if (m[1] === "/") {
      tone = base;
      pace = 1;
    } else if (m[1] === "fast") pace = 0.6;
    else if (m[1] === "slow") pace = 1.6;
    else tone = m[1] as Tone;
    from = m.index + m[0].length;
  }
  segment(raw.slice(from));
  return { tone: toks[0]?.tone ?? base, toks };
}

export interface Typing {
  /** Shows the whole line at once. */
  skip(): void;
  done(): boolean;
  stop(): void;
}

const BASE_MS: Record<Tone, number> = { calm: 34, cheer: 20, angry: 27, nervous: 17, solemn: 55 };

/** Types `raw` into `el` letter by letter. */
export function typeInto(el: HTMLElement, raw: string, voice: Voice, onDone?: () => void, instant = false): Typing {
  const { toks } = parseLine(agree(raw), voice.tone);
  el.className = "vt";
  el.textContent = "";
  const letters: { span: HTMLElement; tok: Tok }[] = [];
  let word: HTMLElement | null = null;
  let n = 0;
  for (const tok of toks) {
    if (/\s/.test(tok.ch) && !tok.html) {
      word = null;
      el.appendChild(document.createTextNode(tok.ch));
      continue;
    }
    if (!word) {
      word = document.createElement("span");
      word.className = "w";
      el.appendChild(word);
    }
    const span = document.createElement("span");
    span.className = `ch t-${tok.tone}${tok.em ? " em" : ""}${tok.wave ? " wave" : ""}${tok.hl ? " hl" : ""}`;
    if (tok.html) span.innerHTML = tok.ch;
    else span.textContent = tok.ch;
    if (tok.color) span.style.color = tok.color;
    span.style.setProperty("--i", String(n++));
    span.style.setProperty("--r", String(Math.random()));
    if (tok.em && tok.tone === "cheer") word.classList.add("drop");
    word.appendChild(span);
    letters.push({ span, tok });
  }
  // a swinging word moves syllable by syllable, each one on its own (own phase and own amplitude)
  const waveWords = new Map<HTMLElement, { span: HTMLElement; tok: Tok }[]>();
  for (const l of letters) if (l.tok.wave) waveWords.set(l.span.parentElement!, [...(waveWords.get(l.span.parentElement!) ?? []), l]);
  for (const group of voice.syllableWave ? waveWords.values() : []) {
    const text = group.map((l) => l.tok.ch).join("");
    let at = 0;
    for (const len of syllables(text)) {
      const phase = Math.random().toFixed(2);
      const amp = (0.8 + Math.random() * 0.9).toFixed(2);
      for (const l of group.slice(at, at + len)) {
        l.span.style.setProperty("--sp", phase);
        l.span.style.setProperty("--sa", amp);
      }
      at += len;
    }
  }
  let i = 0;
  let lastWord: HTMLElement | null = null;
  let prevCh = "";
  let timer = 0;
  let finished = false;
  if (!voice.silent && !instant) duckMusic(true);
  const finish = (): void => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    duckMusic(false);
    onDone?.();
  };
  const step = (): void => {
    if (i >= letters.length) return finish();
    const { span, tok } = letters[i++];
    span.classList.add("on");
    const wordEl = span.parentElement!;
    const wordStart = wordEl !== lastWord;
    lastWord = wordEl;
    wordEl.classList.add("go"); // an insisted word of a hyped line drops onto the bubble when its first letter shows
    const tone = tok.tone;
    const c = tok.ch;
    const punct = /[.,!?…:;]/.test(c);
    const lettersInWordNow = wordEl.children.length;
    const wordEndNow = !letters[i] || letters[i].span.parentElement !== wordEl;
    if (!voice.silent && !punct && !tok.html) voiceTick(tone, voice.pitch, !!tok.em, c.charCodeAt(0), voice.gain ?? 1, wordStart, !!tok.em && wordEndNow && lettersInWordNow >= 10);
    else if (!voice.silent && tok.em && punct) voiceTick(tone, voice.pitch, true, 0, voice.gain ?? 1, false);
    // an insisted word is slowed down so it lands (hype: twice as slow, stretched letters drawn out, a beat after the word)
    let ms = BASE_MS[tone];
    if (tok.em) {
      // the words that matter are clearly slower than the rest (the rest of a hype line is quick)
      ms = Math.max(ms * 3, tone === "cheer" ? 92 : 80);
      if (wordEl.children.length <= 3) ms *= 0.75; // short words ("du", "vu") must not drag
      if (prevCh === c) ms *= 1.45;
      if (c === "-" || c === "'" || c === "’") ms = BASE_MS[tone]; // a compound (LAI-SHI) is one word: nothing to wait for in the hyphen
    }
    const nxt = letters[i]?.tok;
    const lettersInWord = wordEl.children.length;
    const wordEnds = !nxt || letters[i].span.parentElement !== wordEl;
    if (tok.em && tone === "cheer" && wordEnds) ms += Math.min(220, lettersInWord * 45); // a short word ("vu") needs a shorter beat than a long one
    prevCh = c;
    ms *= tok.pace;
    ms += tok.pauseAfter ?? 0;
    ms *= 1 + (Math.random() - 0.5) * (tone === "nervous" ? 0.9 : 0.35);
    if (c === ",") ms += 150;
    else if (c === "…") ms += 450;
    else if (".!?:;".includes(c)) ms += 420; // a real pause at each full stop
    timer = window.setTimeout(step, ms);
  };
  if (instant) {
    for (const l of letters) l.span.classList.add("on");
    i = letters.length;
    finished = true;
  } else if (!letters.length) finish();
  else timer = window.setTimeout(step, 60);
  return {
    skip() {
      if (finished) return;
      window.clearTimeout(timer);
      for (const l of letters) l.span.classList.add("on");
      i = letters.length;
      finish();
    },
    done: () => finished,
    stop() {
      finished = true;
      window.clearTimeout(timer);
      duckMusic(false);
    },
  };
}
