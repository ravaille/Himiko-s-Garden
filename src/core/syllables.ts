/**
 * Rough French syllables of a word (vowel groups, with a consonant going to the next syllable unless there are two of them;
 * a final silent "e" stays with the syllable before). Returns the length of each syllable.
 */
export function syllables(word: string): number[] {
  const w = word.toLowerCase();
  const vowel = (c: string): boolean => "aeiouyàâäéèêëîïôöùûüœæ".includes(c);
  const cuts: number[] = [];
  let i = 0;
  while (i < w.length) {
    while (i < w.length && !vowel(w[i])) i++;
    while (i < w.length && vowel(w[i])) i++;
    let j = i;
    while (j < w.length && !vowel(w[j])) j++;
    if (j >= w.length) break; // no vowel afterwards: the rest closes this syllable
    const run = j - i;
    // one consonant: it starts the next syllable; two or more: the first closes this one (a few pairs stay together)
    const pair = w.slice(j - 2, j);
    const together = ["ch", "ph", "th", "gn", "pr", "br", "tr", "dr", "cr", "gr", "fr", "vr", "pl", "bl", "cl", "gl", "fl", "qu"].includes(pair);
    cuts.push(run <= 1 ? i : together ? j - 2 : j - 1);
    i = j;
  }
  const out: number[] = [];
  let prev = 0;
  for (const c of cuts) {
    if (c > prev) out.push(c - prev);
    prev = Math.max(prev, c);
  }
  if (w.length > prev) out.push(w.length - prev);
  // a lone final "e" (or "es", "s") goes back to the syllable before
  if (out.length > 1 && out[out.length - 1] <= 1 && "es".includes(w[w.length - 1])) out[out.length - 2] += out.pop()!;
  return out;
}
