import type { Look } from "../../core/look";

/** Looks of the people of the world, by the `look` id of the NPC (data/world.ts). Placeholders until the cast is written. */
export const NPC_LOOKS: Record<string, Look> = {
  mom: { sex: "f", hair: 5, hairColor: 1, skin: 1, top: 6, bottom: 6, bottomStyle: 2, extras: ["bow:#ff8ab4", "apron"] },
  olga: { sex: "m", hair: 0, hairColor: 4, skin: 0, top: 4, bottom: 1, bottomStyle: 0, extras: ["mustache", "cane", "jacket"] },
  villager: { sex: "m", hair: 1, hairColor: 3, skin: 1, top: 2, bottom: 0, bottomStyle: 0, extras: ["glasses"] },
  shopkeeper: { sex: "f", hair: 4, hairColor: 0, skin: 2, top: 0, bottom: 1, bottomStyle: 0, extras: ["bow:#ff8ab4", "apron:#4fae5a"] },
  hiker: { sex: "m", hair: 0, hairColor: 2, skin: 2, top: 4, bottom: 2, bottomStyle: 1, extras: ["cap", "backpack"] },
  student: { sex: "f", hair: 3, hairColor: 0, skin: 0, top: 5, bottom: 0, bottomStyle: 2, extras: ["bow:#7ad0ff"] },
  guard: { sex: "m", hair: 0, hairColor: 1, skin: 1, top: 7, bottom: 0, bottomStyle: 0, extras: ["cap:#2a3a6a"] },
  // the league champions (placeholders until the real art: docs/design/29)
  fullcrate: { sex: "m", hair: 0, hairColor: 4, skin: 0, top: 7, bottom: 1, bottomStyle: 0, extras: ["coat", "beard"] },
  confu: { sex: "m", hair: 0, hairColor: 4, skin: 1, top: 6, bottom: 5, bottomStyle: 0, extras: ["mustache"] },
  gall: { sex: "m", hair: 7, hairColor: 5, skin: 0, top: 7, bottom: 7, bottomStyle: 0, extras: ["glasses", "coat"] },
  henri: { sex: "m", hair: 6, hairColor: 1, skin: 2, top: 4, bottom: 3, bottomStyle: 0, extras: ["cap"] },
  pluto: { sex: "m", hair: 1, hairColor: 2, skin: 2, top: 2, bottom: 2, bottomStyle: 0, extras: ["beard", "backpack"] },
  // their disciples (placeholders)
  hippo: { sex: "m", hair: 7, hairColor: 1, skin: 1, top: 0, bottom: 3, bottomStyle: 0, extras: ["glasses"] },
  lyn: { sex: "m", hair: 0, hairColor: 0, skin: 3, top: 1, bottom: 4, bottomStyle: 0, extras: ["cap"] },
  xeno: { sex: "m", hair: 2, hairColor: 2, skin: 2, top: 5, bottom: 2, bottomStyle: 1, extras: ["backpack"] },
  alpha: { sex: "m", hair: 6, hairColor: 3, skin: 0, top: 3, bottom: 1, bottomStyle: 0 },
  mike: { sex: "m", hair: 1, hairColor: 4, skin: 1, top: 4, bottom: 6, bottomStyle: 0, extras: ["cap:#e8e4d6"] },
  xela: { sex: "f", hair: 3, hairColor: 5, skin: 0, top: 1, bottom: 7, bottomStyle: 2, extras: ["bow:#ff8ab4"] },
  levia: { sex: "f", hair: 5, hairColor: 6, skin: 1, top: 6, bottom: 5, bottomStyle: 2, extras: ["coat"] },
  lili: { sex: "f", hair: 4, hairColor: 7, skin: 0, top: 0, bottom: 3, bottomStyle: 2, extras: ["bow:#ffd24a", "apron:#e8e4d6"] },
  theo: { sex: "m", hair: 0, hairColor: 1, skin: 2, top: 7, bottom: 1, bottomStyle: 0, extras: ["jacket"] },
  alex: { sex: "m", hair: 7, hairColor: 3, skin: 1, top: 2, bottom: 0, bottomStyle: 0 },
};

/** Things that are not people: drawn as objects. */
export const PROP_LOOKS = new Set(["vending", "pc", "box", "sign"]);
