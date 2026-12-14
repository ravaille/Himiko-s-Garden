import { OLGA_DECK, STARTER_GENERAL_IDS, starterDeckOf } from "./starters";
import { autoFill } from "../core/deckrules";
import { nextRandom } from "../core/rng";
import type { CardDef } from "../core/types";
import type { Dir, Maps, Warp, WorldMap, WorldState } from "../core/world";
import { COLLECTION, cardById } from "./collection";
import { ACTE1_MAPS } from "./acte1";
import { CHAMPION_DECKS } from "./league";

/**
 * PLACEHOLDER WORLD: a hamlet, a house, a shop and a route, only to test walking, talking, warps and trainer duels.
 * Names, dialogues and layout are provisional: the real world, story and characters are being written by Romain
 * (docs/design/storytelling/12-world-and-campaign.md).
 */

import { border, grid, house, npc, put, rect, rows, street } from "./mapkit";

// What the player thinks when trying to leave the neighbourhood before helping Olga (DRAFT, to be rewritten by Romain).
const BLOCKED = ["(Si je n'aide pas le vieux crouton, ma mère va me buter…)", "(Je préfère la vie. Direction la maison au bout du chemin.)"];
/** Once Olga is helped, the avenue (and its duelists) stays closed until the mother has paid. */
const BLOCKED_MOM = ["(Maman m'attend sûrement : je ferais mieux de rentrer d'abord.)"];

// ------------------------------------------------------------------ the neighbourhood (a modern town)
function hamlet(): WorldMap {
  const g = grid(24, 16, ".");
  border(g, "T");
  house(g, 3, 2, 4, 4); // home
  house(g, 13, 2, 5, 15, "X", "J"); // the shop
  house(g, 18, 9, 4, 19); // the new neighbour's house, at the end of the lane
  street(g, 5);
  rect(g, 1, 12, 22, 1, ","); // the path in front of the neighbour's house
  rect(g, 9, 9, 1, 3, ","); // from the street down to that path
  rect(g, 11, 10, 5, 2, "~"); // pond
  for (const [x, y] of [[7, 1], [10, 2], [21, 3], [2, 9], [4, 13], [14, 14], [21, 14]]) put(g, x, y, "T");
  for (const [x, y] of [[9, 3], [20, 2], [6, 10], [17, 13], [1, 3]]) put(g, x, y, "B");
  for (const [x, y] of [[10, 3], [19, 4], [7, 11], [8, 11], [13, 13], [14, 13], [3, 11]]) put(g, x, y, "F");
  for (const x of [8, 9, 10]) put(g, x, 4, "K");
  for (const x of [20, 21, 22]) put(g, x, 4, "K");
  for (const x of [6, 13, 16, 19]) put(g, x, 8, "U");
  put(g, 6, 7, "C");
  put(g, 7, 7, "O");
  for (const y of [5, 6, 7, 8]) put(g, 0, y, "T"); // the street ends in the trees on the west side
  const warps: Warp[] = [
    ...[5, 6, 7, 8].map((y) => ({ x: 23, y, to: "route1", tx: 1, ty: y, dir: "right" as Dir, needs: "olgaDone", blocked: BLOCKED })),
    ...[5, 6, 7, 8].map((y) => ({ x: 23, y, to: "route1", tx: 1, ty: y, dir: "right" as Dir, needs: "momGift", blocked: BLOCKED_MOM })),
    { x: 4, y: 4, to: "home", tx: 5, ty: 6, dir: "up" },
    { x: 15, y: 4, to: "shop", tx: 4, ty: 5, dir: "up" },
    { x: 19, y: 11, to: "olga", tx: 4, ty: 6, dir: "up" },
  ];
  return {
    id: "hamlet",
    name: "Hameau",
    rows: rows(g),
    warps,
    npcs: [
      npc("sign-hamlet", "Panneau", 9, 5, "down", "sign", "sign", ["Hameau.", "Avenue : vers l'est →"]),
      npc("villager", "Habitant", 11, 8, "right", "talk", "villager", // DRAFT (Romain's idea, 2026-12-12): the villager welcomes the player to the demo
["Bienvenue dans la {g|démo} ! ;)", "Prends ton temps, regarde autour de toi… et <cheer>{!|enjoy} !"]),
      npc("vending", "Distributeur", 21, 8, "up", "vending", "vending", ["Une borne à boosters."]),
      npc("olga-out", "Olga", 20, 12, "left", "script", "olga", [], { script: "olgaOutside", unless: "olgaMet" }),
      npc("box1", "Carton", 18, 12, "down", "sign", "box", ["Un carton. Il est lourd."], { unless: "olgaMet" }),
      npc("box2", "Carton", 21, 12, "down", "sign", "box", ["Encore un carton. Qu'est-ce qu'il y a dedans ?"], { unless: "olgaMet" }),
    ],
  };
}

function home(): WorldMap {
  return {
    id: "home",
    name: "Maison",
    rows: ["##w#####w##", "#bfhhfvffp#", "#fffffffff#", "#fffuuufff#", "#fffuuufff#", "#fffsssfff#", "#fffffffff#", "#####d#####"],
    warps: [{ x: 5, y: 7, to: "hamlet", tx: 4, ty: 5, dir: "down" }],
    npcs: [
      npc("pc", "PC", 8, 1, "down", "pc", "pc", ["Tu allumes le PC : c'est ici que tu gères tes decks."]),
      npc("mom", "Maman", 2, 3, "right", "script", "mom", [], { script: "mom" }),
      // Réo is only there while the scene where he waits for the player plays
      npc("reo", "Réo", 5, 4, "up", "talk", "alpha", ["…"], { when: "reoHere" }),
    ],
  };
}

function shop(): WorldMap {
  return {
    id: "shop",
    name: "Boutique",
    rows: ["##w####w##", "#iiiffiii#", "#ffffffff#", "#fxxxxfff#", "#ffffffff#", "#fffffffp#", "####d#####"],
    warps: [{ x: 4, y: 6, to: "hamlet", tx: 15, ty: 5, dir: "down" }],
    npcs: [npc("shopkeeper", "Vendeur", 6, 3, "left", "shop", "shopkeeper", ["Bienvenue ! Voici nos cartes.", "Il y a aussi une borne à boosters dans la rue, à l'est : trois séries pour l'instant."])],
  };
}

function olga(): WorldMap {
  return {
    id: "olga",
    name: "Chez Olga",
    rows: ["##w####w##", "#hhhffvfp#", "#ffffffff#", "#ffuuuuff#", "#ffuuuuff#", "#ssfffftt#", "#ffffffff#", "####d#####"],
    warps: [{ x: 4, y: 7, to: "hamlet", tx: 19, ty: 12, dir: "down" }],
    npcs: [
      npc("olga-in", "Olga", 4, 3, "down", "script", "olga", [], { script: "olgaInside", when: "olgaMet", unless: "olgaGone" }),
      // the note he leaves on the table when he goes training (three versions, see data/league.ts deriveFlags)
      npc("note-won", "Mot d'Olga", 4, 3, "down", "sign", "sign", ["« Quelle humiliation délicieuse ! Je pars m'entraîner : la prochaine fois, ça ne se passera pas comme ça. En attendant, un astronome du côté des néons adore les défis : Gall Ill laid. Va l'embêter de ma part. Ne dis rien à ta mère. — Olga »"], { when: "noteWon" }),
      npc("note-gall", "Mot d'Olga", 4, 3, "down", "sign", "sign", ["« Alors comme ça tu as battu Lucius ? Pas mal pour une demi-portion ! Je suis parti m'entraîner pour ne pas perdre contre toi la prochaine fois. Si tu cherches un défi, Gall Ill laid, du côté des néons, a des mystères à te montrer. — Olga »"], { when: "noteLostGall" }),
      npc("note-plain", "Mot d'Olga", 4, 3, "down", "sign", "sign", ["« Parti m'entraîner pour ne pas perdre contre toi la prochaine fois. Ne te repose pas trop, demi-portion ! — Olga »"], { when: "noteLostPlain" }),
      // the mess of the move: the boxes disappear once the player has helped (scene olgaOutside sets olgaTidy)
      ...[[2, 2], [3, 2], [7, 2], [6, 3], [7, 4], [2, 4], [5, 5], [3, 6], [7, 6]].map(([x, y], k) =>
        npc(`mess${k}`, "Carton", x, y, "down", "sign", "box", [k % 2 ? "Des livres, pêle-mêle." : "Un carton plein à craquer."], { unless: "olgaTidy" }),
      ),
    ],
  };
}

// ------------------------------------------------------------------ the avenue
function route1(): WorldMap {
  const g = grid(28, 14, ".");
  border(g, "T");
  house(g, 3, 2, 6, null); // an apartment building
  house(g, 12, 2, 5, null, "X", "J"); // a cafe
  house(g, 21, 2, 4, null);
  street(g, 5);
  for (const [x, y] of [[2, 9], [6, 12], [10, 10], [15, 12], [24, 11], [20, 9]]) put(g, x, y, "T");
  for (const [x, y] of [[4, 10], [12, 12], [18, 12], [26, 9]]) put(g, x, y, "B");
  for (const [x, y] of [[8, 10], [9, 10], [9, 11], [22, 10], [23, 10]]) put(g, x, y, "F");
  rect(g, 13, 9, 4, 2, "~");
  for (const x of [9, 10, 11]) put(g, x, 4, "K");
  for (const x of [17, 18, 19]) put(g, x, 4, "K");
  for (const x of [12, 16, 22]) put(g, x, 8, "U");
  put(g, 12, 6, "C");
  put(g, 13, 6, "O");
  return {
    id: "route1",
    name: "Avenue",
    rows: rows(g),
    warps: [
      ...[0, 1, 2, 3].map((k) => ({ x: 0, y: 5 + k, to: "hamlet", tx: 22, ty: 5 + k, dir: "left" as Dir })),
      ...[0, 1, 2, 3].map((k) => ({ x: 27, y: 5 + k, to: "downtown", tx: 1, ty: 5 + k, dir: "right" as Dir, needs: "reoMet", blocked: ["Maman voulait me parler : je ferais mieux de rentrer d'abord.", "Le centre-ville attendra un peu."] })),
    ],
    npcs: [
      npc("sign-route1", "Panneau", 25, 5, "down", "sign", "sign", ["Avenue.", "Centre-ville →"]),
      npc("hiker", "Joggeur", 7, 8, "right", "trainer", "hiker", ["Hé, toi ! On se bat ?"], { sight: 4, reward: 90, defeatedLines: ["Belle partie ! Je m'entraîne encore."] }),
      npc("student", "Étudiante", 18, 5, "left", "trainer", "student", ["Je t'ai vu ! En garde !"], { sight: 5, reward: 105, defeatedLines: ["J'ai encore beaucoup à apprendre..."] }),
      npc("guard", "Agent", 23, 8, "left", "trainer", "guard", ["Halte ! Prouve ta valeur."], { sight: 2, reward: 120, defeatedLines: ["Tu peux passer."] }),
    ],
  };
}

export const MAPS: Maps = Object.fromEntries([hamlet(), home(), shop(), olga(), route1(), ...ACTE1_MAPS].map((m) => [m.id, m]));

export const START: WorldState = { map: "hamlet", x: 10, y: 5, dir: "down", defeated: [] };

// ------------------------------------------------------------------ decks
/** The five Generals in Olga's casket (docs/design/gameplay/21-decks-de-depart.md). */
export const STARTER_GENERALS = STARTER_GENERAL_IDS;

/** The player's starting deck: the chosen starter General's 40-card deck (a General outside the five gets a filled-up deck). */
export function starterDeck(generalId: string): CardDef[] {
  const known = starterDeckOf(generalId);
  if (known) return known;
  const general = cardById(generalId);
  if (!general) return [];
  const holder = { rngState: 7919 };
  return autoFill([general], COLLECTION.filter((c) => !c.rank), () => nextRandom(holder));
}

/** One of the five starter decks, picked by the id of the duelist (always the same one for the same id). */
function starterOfKey(key: string): CardDef[] {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const id = STARTER_GENERAL_IDS[(h >>> 0) % STARTER_GENERAL_IDS.length];
  return starterDeckOf(id)!.slice();
}

/**
 * A tournament opponent: "tourn:<city>:<round>:<b|c>". "b": one of the five starter decks; "c" (once the department champions are
 * beaten): the deck of a champion or of one of their disciples. The draw changes every real hour.
 */
function tournamentDeck(key: string): CardDef[] {
  const [, city, round, kind] = key.split(":");
  const hour = Math.floor(Date.now() / 3_600_000);
  let h = 2166136261;
  for (const ch of `${city}:${round}:${hour}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  if (kind === "c") {
    const pool = Object.values(CHAMPION_DECKS);
    return pool[(h >>> 0) % pool.length].slice();
  }
  return starterDeckOf(STARTER_GENERAL_IDS[(h >>> 0) % STARTER_GENERAL_IDS.length])!.slice();
}

/** A deck drawn once from the collection with a fixed seed: the same key always gives the same 40 cards (no officers). */
export function seededDeck(key: string): CardDef[] {
  if (key === "olga") return OLGA_DECK.slice(); // the real deck of Olga (Nobunaga)
  if (CHAMPION_DECKS[key]) return CHAMPION_DECKS[key].slice(); // a league champion's real deck (data/league.ts)
  if (key.startsWith("tourn:")) return tournamentDeck(key); // a tournament participant (docs/design/29)
  if (key.startsWith("t-")) return starterOfKey(key); // the duelists of the roads and cities play one of the five starter decks
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const holder = { rngState: h >>> 0 };
  return autoFill([], COLLECTION.filter((c) => !c.rank), () => nextRandom(holder));
}
