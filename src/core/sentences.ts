/**
 * Splits a line of dialogue into sentences, so each one gets its own bubble (rhythm: Romain, 2026-12-12).
 * The text keeps its markup: the tone and pace tags active at a cut are repeated at the start of the next piece,
 * a colour mark `{r|...}` is never cut, a thought written "(like this)" stays wrapped in its parentheses, and tiny
 * pieces ("Hé !") are glued to the next one.
 */

const TAG = new RegExp("^<(calm|cheer|angry|nervous|solemn|fast|slow|pause|/)>");
const TONES = ["calm", "cheer", "angry", "nervous", "solemn"];
const END = ".!?…";
const MIN_VISIBLE = 14;

/** The text as the player reads it (no tags, no marks). */
const visible = (s: string): string =>
  s
    .replace(new RegExp("<(calm|cheer|angry|nervous|solemn|fast|slow|pause|/)>", "g"), "")
    .replace(new RegExp("[{][^|}]+[|]([^}]*)[}]", "g"), "$1");

function cut(raw: string): string[] {
  const out: string[] = [];
  let tone = "";
  let pace = "";
  let cur = "";
  let depth = 0;
  let i = 0;
  const prefix = () => (tone ? `<${tone}>` : "") + (pace ? `<${pace}>` : "");
  while (i < raw.length) {
    const ch = raw[i];
    if (ch === "<") {
      const m = TAG.exec(raw.slice(i, i + 14));
      if (m) {
        if (m[1] === "/") {
          tone = "";
          pace = "";
        } else if (TONES.includes(m[1])) tone = m[1];
        else if (m[1] !== "pause") pace = m[1];
        cur += m[0];
        i += m[0].length;
        continue;
      }
    }
    if (ch === "{") depth++;
    if (ch === "}") depth = Math.max(0, depth - 1);
    cur += ch;
    i++;
    if (depth === 0 && END.includes(ch) && raw[i] === " ") {
      let j = i;
      while (raw[j] === " ") j++;
      const next = raw[j];
      // an ellipsis followed by a lowercase letter goes on in the same sentence
      const lower = next !== undefined && next === next.toLowerCase() && next !== next.toUpperCase();
      if (j < raw.length && !(ch === "…" && lower)) {
        out.push(cur.trim());
        cur = prefix();
        i = j;
      }
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function splitSentences(text: string): string[] {
  const t = text.trim();
  if (t.startsWith("(") && t.endsWith(")")) return cut(t.slice(1, -1)).map((p) => `(${p})`);
  return cut(t);
}

/** Splits, then glues the pieces that are too short to deserve a bubble of their own. */
export function sentencesForBubbles(text: string): string[] {
  const parts = splitSentences(text);
  if (!parts.length) return [text];
  const out: string[] = [];
  for (const p of parts) {
    const prev = out[out.length - 1];
    if (prev !== undefined && visible(prev).length < MIN_VISIBLE) out[out.length - 1] = `${prev} ${p}`;
    else out.push(p);
  }
  const last = out[out.length - 1];
  if (out.length > 1 && visible(last).length < MIN_VISIBLE) {
    out.pop();
    out[out.length - 1] = `${out[out.length - 1]} ${last}`;
  }
  return out;
}
