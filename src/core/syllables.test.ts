import { describe, expect, it } from "vitest";
import { syllables } from "./syllables";

const cut = (w: string): string[] => {
  let at = 0;
  return syllables(w).map((n) => {
    const s = w.slice(at, at + n);
    at += n;
    return s;
  });
};

describe("syllables", () => {
  it("cuts French words in rough syllables", () => {
    expect(cut("Hehehe")).toEqual(["He", "he", "he"]);
    expect(cut("Excellent")).toEqual(["Ex", "cel", "lent"]);
    expect(cut("choix")).toEqual(["choix"]);
    expect(cut("travail")).toEqual(["tra", "vail"]);
  });
  it("always covers the whole word", () => {
    for (const w of ["beaucoup", "doucement", "ça", "sortir", "montrerai", "AGLOOOOOMMM", "x"]) expect(syllables(w).reduce((a, b) => a + b, 0)).toBe(w.length);
  });
});
