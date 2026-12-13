import { describe, expect, it } from "vitest";
import { DEMON_H, DEMON_W, HIMIKO_H, HIMIKO_W, drawDemon, drawHimiko } from "./legend";

const count = (s: { data: Uint8ClampedArray }) => {
  let n = 0;
  for (let i = 3; i < s.data.length; i += 4) if (s.data[i] > 0) n++;
  return n;
};

describe("legend figures (intro cinematic)", () => {
  it("draw in their frame and are never empty", () => {
    for (let sway = -2; sway <= 2; sway++) {
      const h = drawHimiko(sway);
      expect([h.w, h.h]).toEqual([HIMIKO_W, HIMIKO_H]);
      expect(count(h)).toBeGreaterThan(1500);
      const d = drawDemon(sway, sway > 0);
      expect([d.w, d.h]).toEqual([DEMON_W, DEMON_H]);
      expect(count(d)).toBeGreaterThan(3000);
    }
  });
  it("the Demon's eyes change colour when they pulse", () => {
    expect(drawDemon(0, true).data).not.toEqual(drawDemon(0, false).data);
  });
});
