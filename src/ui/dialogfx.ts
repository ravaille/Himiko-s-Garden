import { H_EURO } from "./currency";
import { voiceTick } from "./audio";

/**
 * Living dialogue text (Romain's references: Katana Zero). Letters appear one by one at a rhythm and with a sound that carry the tone
 * (calculator-key bips, a hard "TCH" for anger or for a word to insist on), and move on screen according to the tone.
 *
 * Markup in a line (all optional):
 *  - `<angry>` at the very start sets the tone of the line (calm, cheer, angry, nervous, solemn); otherwise the speaker's voice applies;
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
}

/** DRAFT voices of the speakers (to be corrected by Romain). */
const VOICES: Record<string, Voice> = {
  Olga: { tone: "calm", pitch: 0.8 },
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
export const voiceOf = (speaker?: string): Voice => (speaker && VOICES[speaker]) || { tone: "calm", pitch: 1 };

const COLORS: Record<string, string> = { r: "#ff3b3b", y: "#ffe24a", g: "#5dff6a", o: "#ff9a3c", c: "#4de3ff", p: "#c05cff" };
const TONES: Tone[] = ["calm", "cheer", "angry", "nervous", "solemn"];

interface Tok {
  ch: string;
  html?: boolean;
  color?: string;
  em?: boolean;
}

export function parseLine(raw: string, base: Tone): { tone: Tone; toks: Tok[] } {
  let text = raw;
  let tone = base;
  const m = /^<(\w+)>\s*/.exec(text);
  if (m && (TONES as string[]).includes(m[1])) {
    tone = m[1] as Tone;
    text = text.slice(m[0].length);
  }
  const toks: Tok[] = [];
  const plain = (s: string, color?: string, em?: boolean): void => {
    const re = /H€|[A-ZÀ-ÖØ-Þ]{3,}|[\s\S]/gu;
    let t: RegExpExecArray | null;
    while ((t = re.exec(s))) {
      if (t[0] === "H€") toks.push({ ch: H_EURO, html: true, color, em });
      else if (t[0].length >= 3) for (const c of t[0]) toks.push({ ch: c, color, em: true });
      else toks.push({ ch: t[0], color, em });
    }
  };
  const marks = /\{([rygocp!])\|([^}]*)\}/g;
  let last = 0;
  let k: RegExpExecArray | null;
  while ((k = marks.exec(text))) {
    plain(text.slice(last, k.index));
    plain(k[2], COLORS[k[1]], k[1] === "!" || undefined);
    last = k.index + k[0].length;
  }
  plain(text.slice(last));
  return { tone, toks };
}

export interface Typing {
  /** Shows the whole line at once. */
  skip(): void;
  done(): boolean;
  stop(): void;
}

const BASE_MS: Record<Tone, number> = { calm: 34, cheer: 22, angry: 27, nervous: 17, solemn: 55 };

/** Types `raw` into `el` letter by letter. */
export function typeInto(el: HTMLElement, raw: string, voice: Voice, onDone?: () => void): Typing {
  const { tone, toks } = parseLine(raw, voice.tone);
  el.className = `vt vt-${tone}`;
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
    span.className = `ch${tok.em ? " em" : ""}`;
    if (tok.html) span.innerHTML = tok.ch;
    else span.textContent = tok.ch;
    if (tok.color) span.style.color = tok.color;
    span.style.setProperty("--i", String(n++));
    span.style.setProperty("--r", String(Math.random()));
    word.appendChild(span);
    letters.push({ span, tok });
  }
  let i = 0;
  let timer = 0;
  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    onDone?.();
  };
  const step = (): void => {
    if (i >= letters.length) return finish();
    const { span, tok } = letters[i++];
    span.classList.add("on");
    const c = tok.ch;
    const punct = /[.,!?…:;]/.test(c);
    if (!voice.silent && !punct && !tok.html) voiceTick(tone, voice.pitch, !!tok.em, c.charCodeAt(0));
    else if (!voice.silent && tok.em && punct) voiceTick(tone, voice.pitch, true, 0);
    let ms = BASE_MS[tone] + (tok.em ? 26 : 0);
    ms *= 1 + (Math.random() - 0.5) * (tone === "nervous" ? 0.9 : 0.35);
    if (c === ",") ms += 110;
    else if (c === "…") ms += 260;
    else if (".!?:;".includes(c)) ms += 210;
    timer = window.setTimeout(step, ms);
  };
  if (!letters.length) finish();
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
    },
  };
}
