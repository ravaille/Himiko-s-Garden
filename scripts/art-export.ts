// Exports the code-drawn world art to PNG files (art-export/), to look at it or to hand it to an artist as a template.
// Usage: npx tsx scripts/art-export.ts
import { BOTTOM_COLORS, HAIR_STYLES, type Look } from "../src/core/look";
import { CHAR_H as CH, CHAR_W as CW, FACINGS, characterFrame, drawProp, propNames } from "../src/ui/art/chars";
import { NPC_LOOKS } from "../src/ui/art/looks";
import { paintScene, type Actor } from "../src/ui/art/scene";
import { Surface } from "../src/ui/art/surface";
import { PAINTERS, TILE, renderTile } from "../src/ui/art/tiles";
import { MAPS } from "../src/data/world";
import { buildCharacterSheet, buildTileSheet } from "../src/ui/art/sheets";
import { writePng } from "./png";

const OUT = "art-export";

// 0. templates for an artist: the current art at native size, in the exact layout the game loads from public/art/world/
writePng(`${OUT}/template/tileset.png`, buildTileSheet());
writePng(`${OUT}/template/characters.png`, buildCharacterSheet());
console.log("template/: tileset.png and characters.png (native size, ready to be edited and dropped in public/art/world/)");

// 1. every tile, in a grid (neighbours: itself on the left and right, grass above and below)
const keys = Object.keys(PAINTERS);
const cols = 8;
const sheet = new Surface(cols * TILE, Math.ceil(keys.length / cols) * TILE);
keys.forEach((ch, i) => sheet.blit(renderTile(ch, { x: i, y: 1, f: 0, nb: (dx) => (dx === 0 ? ch : " ") }), (i % cols) * TILE, Math.floor(i / cols) * TILE));
writePng(`${OUT}/tileset.png`, sheet.scaled(2));
console.log(`tileset.png: ${keys.length} tiles: ${keys.join("")}`);

// 2. characters: the looks of the world, 4 directions x 3 frames
const names = Object.keys(NPC_LOOKS);
const chars = new Surface(12 * CW, names.length * CH);
names.forEach((n, r) => FACINGS.forEach((f, d) => [0, 1, 2].forEach((fr) => chars.blit(characterFrame(NPC_LOOKS[n], f, fr), (d * 3 + fr) * CW, r * CH))));
writePng(`${OUT}/characters.png`, chars.scaled(2));
console.log(`characters.png: ${names.join(", ")}`);

// 3. hairstyles: every style, front and back and side, on a neutral body
const hair = new Surface(HAIR_STYLES * CW * 3, CH * 2);
for (let s = 0; s < HAIR_STYLES; s++) {
  for (const sex of ["m", "f"] as const) {
    const look: Look = { sex, hair: s, hairColor: (s + 1) % 8, skin: s % 4, top: (s + 2) % 8, bottom: s % BOTTOM_COLORS.length, bottomStyle: sex === "f" ? 2 : 0 };
    ["down", "up", "left"].forEach((f, i) => hair.blit(characterFrame(look, f as "down", 0), s * CW * 3 + i * CW, sex === "m" ? 0 : CH));
  }
}
writePng(`${OUT}/hairstyles.png`, hair.scaled(2));

// 4. objects
const props = new Surface(propNames().length * CW, CH);
propNames().forEach((n, i) => props.blit(drawProp(n), i * CW, 0));
writePng(`${OUT}/props.png`, props.scaled(2));

// 5. a street and a room, to judge the whole
const street = [
  "TTTTTTTTTTTTTTTTTTTTTTTT",
  "T.....................PT",
  "T..YYYY...XXXXX..UB....T",
  "T..YYYY...XXXXX....FF..T",
  "T..HDHH...JJDJJ..K.KK..T",
  "T,,,,,,,,,,,,,,,,,,,,,,,",
  "TaaaaaaaaaaaaaaaaaaaaaaT".replace("T", "a").replace(/T$/, "a"),
  "eeeeeeeeeeeeeeeeeeeeeeee",
  ",,,,,,,,,,,,,,,,,,,,,,,,",
  "T..C.O......~~~~...YYYY.",
  "T..........~~~~~~..YYYY.",
  "T...F.FF...~~~~~~..HDHH.",
  "T,,,,,,,,,,,,,,,,,,,,,,,",
  "TTTTTTTTTTTTTTTTTTTTTTTT",
];
const actors: Actor[] = [
  { x: 4, y: 5, facing: "down", frame: 0, look: { sex: "m", hair: 1, hairColor: 2, skin: 1, top: 5, bottom: 0, bottomStyle: 0 } },
  { x: 8, y: 5, facing: "right", frame: 1, look: "mom" },
  { x: 12, y: 8, facing: "left", frame: 2, look: "olga" },
  { x: 14, y: 5, facing: "up", frame: 0, look: "shopkeeper" },
  { x: 17, y: 8, facing: "down", frame: 0, look: "vending" },
  { x: 19, y: 12, facing: "down", frame: 0, look: "hiker" },
  { x: 21, y: 8, facing: "down", frame: 0, look: "student" },
  { x: 20, y: 5, facing: "down", frame: 0, look: "guard" },
];
const view = new Surface(24 * TILE, 14 * TILE);
paintScene(view, street.map((r) => r.padEnd(24, ".").slice(0, 24)), actors, 0, 0, 0);
writePng(`${OUT}/street.png`, view.scaled(1));

const room = [
  "wwwwwwwwwwww",
  "#hhh#t.pR..#",
  "#..........#",
  "#bb..uuu.vs#",
  "#....uuu...#",
  "#g...uuu.pt#",
  "############",
];
const room2 = ["##wwwwwwwww##", "#qqqqR.hhh..#", "#kkkkkk.....#", "#kkkkkk.ssss#", "#fffffff....#", "#fffff.u.uu.#", "#fffff.u.uu.#", "####dd#######"];
const view2 = new Surface(13 * TILE, 8 * TILE);
paintScene(view2, room2.map((r) => r.padEnd(13, "#").slice(0, 13)), [{ x: 4, y: 4, facing: "right", frame: 0, look: "mom" }, { x: 8, y: 5, facing: "down", frame: 0, look: { sex: "f", hair: 4, hairColor: 2, skin: 1, top: 2, bottom: 0, bottomStyle: 2 } }, { x: 6, y: 1, facing: "down", frame: 0, look: "pc" }], 0, 0, 0);
writePng(`${OUT}/room.png`, view2.scaled(2));
void room;
// 6. the real maps of the game, with their characters
for (const m of Object.values(MAPS)) {
  const w = m.rows[0].length;
  const h = m.rows.length;
  const surface = new Surface(w * TILE, h * TILE);
  const people: Actor[] = m.npcs.map((n) => ({ x: n.x, y: n.y, facing: n.dir, frame: 0, look: n.look ?? "villager" }));
  people.push({ x: m.warps[0].tx, y: m.warps[0].ty, facing: "up", frame: 0, look: { sex: "m", hair: 1, hairColor: 2, skin: 1, top: 5, bottom: 0, bottomStyle: 0 } });
  paintScene(surface, m.rows, people, 0, 0, 0);
  writePng(`${OUT}/map-${m.id}.png`, surface.scaled(1));
}
console.log(`written to ${OUT}/`);
