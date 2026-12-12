import { describe, expect, it } from "vitest";
import { BOTTOM_COLORS, HAIR_BASIC, HAIR_COLORS, HAIR_STYLES, SKINS, TOP_COLORS, defaultLook, sanitizeLook, type Look } from "../../core/look";
import { TILES } from "../../core/world";
import { MAPS } from "../../data/world";
import { CHAR_H, CHAR_W, FACINGS, characterFrame, drawProp, propNames } from "./chars";
import { drawCuteCharacter } from "./cute";
import { NPC_LOOKS, PROP_LOOKS } from "./looks";
import { paintScene } from "./scene";
import { CHARACTER_ORDER, TILE_ORDER, applyCharacterSheet, applyTileSheet, buildCharacterSheet, buildTileSheet } from "./sheets";
import { Surface } from "./surface";
import { PAINTERS, TILE, renderTile, setTileOverride } from "./tiles";

const same = (a: Surface, b: Surface) => a.w === b.w && a.h === b.h && a.data.every((v, i) => v === b.data[i]);
const painted = (s: Surface) => s.data.some((v, i) => i % 4 === 3 && v > 0);

describe("world art", () => {
  it("every tile of the alphabet has a drawing, and every drawing a rule", () => {
    expect(Object.keys(PAINTERS).sort()).toEqual(Object.keys(TILES).sort());
  });
  it("every tile is a full 16x16 picture, with no transparent hole", () => {
    for (const ch of Object.keys(PAINTERS)) {
      const t = renderTile(ch, { x: 3, y: 4, f: 0, nb: () => " " });
      expect([t.w, t.h]).toEqual([TILE, TILE]);
      // furniture and objects stand on a floor, so every tile is opaque
      let holes = 0;
      for (let i = 3; i < t.data.length; i += 4) if (t.data[i] === 0) holes++;
      expect(holes, `tile ${ch}`).toBe(0);
    }
  });
  it("animated water changes from one frame to the next", () => {
    const a = renderTile("~", { x: 1, y: 1, f: 0, nb: () => "~" });
    const b = renderTile("~", { x: 1, y: 1, f: 1, nb: () => "~" });
    expect(same(a, b)).toBe(false);
  });
  it("every character of the world has a look and a picture in every direction and frame", () => {
    const wanted = new Set(Object.values(MAPS).flatMap((m) => m.npcs.map((n) => n.look ?? "villager")));
    for (const id of wanted) expect(NPC_LOOKS[id] || PROP_LOOKS.has(id), id).toBeTruthy();
    for (const id of Object.keys(NPC_LOOKS)) {
      for (const f of FACINGS) for (const fr of [0, 1, 2]) {
        const s = characterFrame(NPC_LOOKS[id], f, fr);
        expect([s.w, s.h]).toEqual([CHAR_W, CHAR_H]);
        expect(painted(s), `${id} ${f} ${fr}`).toBe(true);
      }
    }
    for (const p of propNames()) expect(painted(drawProp(p))).toBe(true);
  });
  it("facing right is facing left, mirrored; walking frames differ from standing", () => {
    const look = NPC_LOOKS.mom;
    expect(same(characterFrame(look, "right", 0), characterFrame(look, "left", 0).flipH())).toBe(true);
    expect(same(characterFrame(look, "down", 0), characterFrame(look, "down", 1))).toBe(false);
    expect(same(characterFrame(look, "down", 1), characterFrame(look, "down", 2))).toBe(false);
  });
  it("every choice of the character creator draws something different and valid", () => {
    const pics = new Set<string>();
    const base = defaultLook("f");
    for (let hair = 0; hair < HAIR_BASIC; hair++) pics.add(characterFrame({ ...base, hair }, "down", 0).data.join());
    expect(pics.size).toBe(HAIR_BASIC);
    for (let i = 0; i < HAIR_COLORS.length; i++) pics.add(characterFrame({ ...base, hairColor: i }, "down", 0).data.join());
    for (let i = 0; i < SKINS.length; i++) pics.add(characterFrame({ ...base, skin: i }, "down", 0).data.join());
    for (let i = 0; i < TOP_COLORS.length; i++) pics.add(characterFrame({ ...base, top: i }, "down", 0).data.join());
    for (let i = 0; i < BOTTOM_COLORS.length; i++) pics.add(characterFrame({ ...base, bottom: i }, "down", 0).data.join());
    for (const bottomStyle of [0, 1, 2] as const) pics.add(characterFrame({ ...base, bottomStyle }, "down", 0).data.join());
    for (const sex of ["m", "f"] as const) expect(painted(characterFrame(defaultLook(sex), "up", 2))).toBe(true);
    expect(pics.size).toBeGreaterThan(HAIR_BASIC + 20);
  });
  it("the cute proposal draws every character in every direction and frame, at the same size", () => {
    for (const look of [...Object.values(NPC_LOOKS), defaultLook("m"), defaultLook("f")]) {
      for (const f of FACINGS) {
        for (const fr of [0, 1, 2]) {
          const s = drawCuteCharacter(look, f, fr);
          expect([s.w, s.h]).toEqual([CHAR_W, CHAR_H]);
          expect(painted(s)).toBe(true);
        }
      }
    }
    const seen = new Set<string>();
    for (let hair = 0; hair < HAIR_STYLES; hair++) {
      for (const f of FACINGS) expect(painted(drawCuteCharacter({ ...defaultLook("m"), hair }, f, 1))).toBe(true);
      seen.add(drawCuteCharacter({ ...defaultLook("m"), hair }, "down", 0).data.join());
    }
    expect(seen.size).toBe(HAIR_STYLES); // every hairstyle looks different
  });
  it("the items of a look survive a save, but junk is dropped", () => {
    const look = sanitizeLook({ ...defaultLook("f"), extras: ["glasses", "bow:#ff7aa8", "tie:red", "hack:#000000", 42] });
    expect(look.extras).toEqual(["glasses", "bow:#ff7aa8"]);
    expect(sanitizeLook({ sex: "m" }).extras).toEqual([]);
  });
  it("an old or damaged save gets a valid look", () => {
    const look: Look = sanitizeLook({ sex: "x", hair: 99, hairColor: -1, skin: "a", top: 3.5, bottom: 2, bottomStyle: 9 });
    expect(look).toMatchObject({ sex: "m", hair: 0, hairColor: 0, skin: 0, top: 0, bottom: 2, bottomStyle: 0 });
    expect(sanitizeLook(undefined)).toEqual(sanitizeLook({}));
  });
  it("a whole map can be painted", () => {
    for (const m of Object.values(MAPS)) {
      const w = m.rows[0].length;
      const s = new Surface(w * TILE, m.rows.length * TILE);
      paintScene(s, m.rows, [], 0, 0, 0);
      expect(painted(s)).toBe(true);
    }
  });
});

describe("PNG sheets that replace the drawn art", () => {
  it("the exported tile sheet, loaded back, gives the same tiles", () => {
    const sheet = buildTileSheet();
    expect(sheet.w).toBe(8 * TILE);
    applyTileSheet(sheet);
    try {
      const ch = TILE_ORDER[3];
      const back = renderTile(ch, { x: 0, y: 0, f: 0, nb: () => " " });
      expect(same(back, sheet.crop(3 * TILE, 0, TILE, TILE))).toBe(true);
    } finally {
      for (const ch of TILE_ORDER) setTileOverride(ch, null);
    }
  });
  it("the exported character sheet has one row per character and 12 frames per row", () => {
    const sheet = buildCharacterSheet();
    expect([sheet.w, sheet.h]).toEqual([12 * CHAR_W, CHARACTER_ORDER.length * CHAR_H]);
    expect(() => applyCharacterSheet(sheet)).not.toThrow();
  });
});
