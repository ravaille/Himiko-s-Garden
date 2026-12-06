import { describe, expect, it } from "vitest";
import { TIER_ORDER, minTier, tierOf } from "../core/tiers";
import type { CardDef } from "../core/types";
import { COLLECTION } from "../data/collection";
import { ARCHETYPES, archetypeOf, archetypesOf } from "../data/sets";
import { STARTERS } from "../data/starters";
import { RN_BLADE } from "../data/ronins";
import { SKELETON_SPELLS } from "../data/archetypes";
import { compareBy, kindOf, matchesQuery, normalize } from "./cardsearch";

const find = (q: string) => COLLECTION.filter((c) => matchesQuery(c, q));

describe("card search", () => {
  it("finds cards by the keyword shown on them, with or without accents", () => {
    const lifesteal = find("vol de vie");
    expect(lifesteal.map((c) => c.id)).toContain("be-sharkonado");
    expect(find("celerite").some((c) => c.keywords?.haste)).toBe(true);
    expect(find("BUSHIDO").some((c) => c.keywords?.bushido)).toBe(true);
    expect(find("multihit").map((c) => c.id)).toContain("be-triclops");
  });
  it("finds cards by the words of their effects", () => {
    expect(find("pioche").length).toBeGreaterThan(3);
    expect(find("duel à mort").map((c) => c.id)).toContain("ro-duel");
  });
  it("finds cards by name, archetype, set and rarity", () => {
    expect(find("loup").map((c) => c.id)).toContain("gen-wolf");
    expect(find("Squelettes").map((c) => c.id)).toContain("gen-xol-tol-ok");
    expect(find("earth invader").length).toBeGreaterThan(20);
    expect(find("légendaire").map((c) => c.id)).toContain("gen-nobunaga"); // rarity is searchable (and so are names such as "Ronin légendaire")
  });
  it("an empty search matches everything", () => {
    expect(find("  ")).toHaveLength(COLLECTION.length);
  });
  it("normalizes accents and case", () => {
    expect(normalize("Résurrection")).toBe("resurrection");
  });
});

describe("kinds and sorting", () => {
  it("tells units, buildings and spells apart", () => {
    expect(kindOf(RN_BLADE)).toBe("unit");
    expect(kindOf(SKELETON_SPELLS[0])).toBe("spell");
    expect(COLLECTION.some((c) => kindOf(c) === "building")).toBe(true);
  });
  it("sorts by attack with spells last, and by rarity with the rarest first", () => {
    const sample = COLLECTION.filter((c) => archetypeOf(c)).slice(0, 80);
    const byAttack = sample.slice().sort(compareBy("attack"));
    const firstSpell = byAttack.findIndex((c) => kindOf(c) !== "unit");
    expect(byAttack.slice(0, firstSpell).every((c, i, a) => i === 0 || a[i - 1].attack >= c.attack)).toBe(true);
    const byTier = sample.slice().sort(compareBy("tier"));
    expect(TIER_ORDER.indexOf(tierOf(byTier[0]))).toBeGreaterThanOrEqual(TIER_ORDER.indexOf(tierOf(byTier[byTier.length - 1])));
  });
});

describe("tiers, archetypes and sets", () => {
  it("every card is at least as rare as its rank allows", () => {
    for (const c of COLLECTION) expect(TIER_ORDER.indexOf(tierOf(c)), c.id).toBeGreaterThanOrEqual(TIER_ORDER.indexOf(minTier(c.rank)));
  });
  it("starter decks: a rare-or-better General, commons, and at most two uncommon (C) cards, never above 23 points per energy", () => {
    for (const s of STARTERS) {
      const uncommon = new Set<string>();
      for (const c of s.deck) {
        if (c.rank === "general") {
          expect(["B", "A", "S"]).toContain(tierOf(c));
          continue;
        }
        expect(["D", "C"], `${s.archetype}: ${c.name}`).toContain(tierOf(c));
        if (tierOf(c) === "C") uncommon.add(c.id);
        if (!c.kind || c.kind === "creature") expect((c.attack + c.hp) / c.cost, `${s.archetype}: ${c.name}`).toBeLessThanOrEqual(23);
      }
      expect(uncommon.size, s.archetype).toBeLessThanOrEqual(2);
    }
  });
  it("the five starter archetypes belong to the three sets", () => {
    expect(ARCHETYPES.length).toBeGreaterThan(5);
    expect(new Set(STARTERS.map((s) => s.set))).toEqual(new Set(["Himiko's protector", "Earth invader", "Beast and creature"]));
    for (const s of STARTERS) expect(archetypeOf(s.general)?.label, s.general.name).toBe(s.archetype);
  });
  it("every card of an archetype's starter deck is found in that archetype", () => {
    for (const s of STARTERS) for (const c of s.deck as CardDef[]) expect(archetypeOf(c)?.label, c.name).toBe(s.archetype);
  });
});

describe("cards in two archetypes", () => {
  it("an assassin of the same set also counts as a ninja", () => {
    const okada = COLLECTION.find((c) => c.id === "ro-okada")!;
    expect(archetypesOf(okada).map((a) => a.label)).toEqual(["Ronins", "Ninjas"]);
    const saito = COLLECTION.find((c) => c.id === "sa-saito")!;
    expect(archetypesOf(saito).map((a) => a.label)).toEqual(["Samouraïs", "Ninjas"]);
  });
  it("a ninja stays a ninja only, and an assassin of another set does not count", () => {
    const apprentice = COLLECTION.find((c) => c.id === "ninja-apprentice" || c.name === "Ninja apprenti")!;
    expect(archetypesOf(apprentice).map((a) => a.label)).toEqual(["Ninjas"]);
    const maskedOni = COLLECTION.find((c) => c.id === "oni-masked")!;
    expect(archetypesOf(maskedOni).map((a) => a.label)).toEqual(["Oni"]);
  });
});
