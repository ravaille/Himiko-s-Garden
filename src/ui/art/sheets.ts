import { CHAR_H, CHAR_W, FACINGS, characterFrame, setCharacterOverride } from "./chars";
import { NPC_LOOKS } from "./looks";
import { Surface } from "./surface";
import { PAINTERS, TILE, renderTile, setTileOverride } from "./tiles";

/**
 * PNG sheets that replace the code-drawn art (docs/design/art/23-art-et-monde.md). `npm run art:export` writes the current
 * art in exactly this layout (folder art-export/template/), so an artist can start from it. Dropped into
 * public/art/world/, the files take over without touching the code.
 *
 *  tileset.png    : 32x32 tiles, 8 per row, in the order of TILE_ORDER (the characters of the map rows).
 *  characters.png : one row per character of CHARACTER_ORDER; 12 frames of 32x48 per row:
 *                   down (stand, step, step), up (...), left (...), right (...).
 */

export const TILE_COLUMNS = 8;
export const TILE_ORDER: string[] = Object.keys(PAINTERS);
export const CHARACTER_ORDER: string[] = Object.keys(NPC_LOOKS);

const CW = CHAR_W;
const CH = CHAR_H;

/** The tile sheet of the current art (as is: the first look of each tile, neighbours ignored). */
export function buildTileSheet(): Surface {
  const sheet = new Surface(TILE_COLUMNS * TILE, Math.ceil(TILE_ORDER.length / TILE_COLUMNS) * TILE);
  TILE_ORDER.forEach((ch, i) => sheet.blit(renderTile(ch, { x: i, y: 1, f: 0, nb: (dx) => (dx === 0 ? ch : " ") }), (i % TILE_COLUMNS) * TILE, Math.floor(i / TILE_COLUMNS) * TILE));
  return sheet;
}

/** Makes a tile sheet replace the drawn tiles. */
export function applyTileSheet(sheet: Surface): void {
  TILE_ORDER.forEach((ch, i) => {
    const x = (i % TILE_COLUMNS) * TILE;
    const y = Math.floor(i / TILE_COLUMNS) * TILE;
    if (x + TILE <= sheet.w && y + TILE <= sheet.h) setTileOverride(ch, sheet.crop(x, y, TILE, TILE));
  });
}

export function buildCharacterSheet(): Surface {
  const sheet = new Surface(12 * CW, CHARACTER_ORDER.length * CH);
  CHARACTER_ORDER.forEach((id, r) => FACINGS.forEach((f, d) => [0, 1, 2].forEach((fr) => sheet.blit(characterFrame(NPC_LOOKS[id], f, fr), (d * 3 + fr) * CW, r * CH))));
  return sheet;
}

export function applyCharacterSheet(sheet: Surface): void {
  CHARACTER_ORDER.forEach((id, r) =>
    FACINGS.forEach((f, d) =>
      [0, 1, 2].forEach((fr) => {
        const x = (d * 3 + fr) * CW;
        const y = r * CH;
        if (x + CW <= sheet.w && y + CH <= sheet.h) setCharacterOverride(id, f, fr, sheet.crop(x, y, CW, CH));
      }),
    ),
  );
}

/** Looks for the PNG sheets next to the game and uses them if they exist (browser only). Silent when there are none. */
export async function loadArtSheets(base: string): Promise<void> {
  const load = (name: string) =>
    new Promise<Surface | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement("canvas");
        cv.width = img.width;
        cv.height = img.height;
        const ctx = cv.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, img.width, img.height);
        const s = new Surface(img.width, img.height);
        s.data.set(data.data);
        resolve(s);
      };
      img.onerror = () => resolve(null);
      img.src = `${base}art/world/${name}`;
    });
  const [tiles, chars] = await Promise.all([load("tileset.png"), load("characters.png")]);
  if (tiles) applyTileSheet(tiles);
  if (chars) applyCharacterSheet(chars);
}
