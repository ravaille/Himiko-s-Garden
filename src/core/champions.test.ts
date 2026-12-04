import { describe, expect, it } from "vitest";
import { ANALECTS, APOTHECARY, CHAMPION_CARDS, CONFU_DECK, HERBALIST, HERBS, HIPPO_DECK, IPOKURA, KOSHI, LYN_DECK, MENCIUS, NOVICE, TEAHOUSE, TEA_CEREMONY, YAN_HUI, ZENGZI } from "../data/champions";
import { COLLECTION } from "../data/collection";
import { starterDeckOf } from "../data/starters";
import { tierOf } from "./tiers";
import { validateDeck } from "./deckrules";
import { beginTurn, endTurn, hurtUnit, newGame, playCard, summonUnit } from "./engine";
import type { CardDef, GameState } from "./types";

const filler: CardDef[] = Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none" });

function game(): GameState {
  const s = newGame([filler, filler], 3);
  beginTurn(s);
  s.players[0].energy = 10;
  return s;
}

describe("Lucious Confu's deck (Koshi)", () => {
  it("is a legal deck, one General", () => {
    expect(validateDeck(CONFU_DECK)).toEqual([]);
    expect(CONFU_DECK.filter((c) => c.rank === "general")).toEqual([KOSHI]);
  });
  it("Koshi makes the weakest ally 5 HP bigger at the end of the turn, wherever he is, without touching attack", () => {
    const s = game();
    summonUnit(s, 0, KOSHI, 3);
    const weak = summonUnit(s, 0, plain("weak", 2, 5), 1)!;
    summonUnit(s, 0, plain("big", 20, 40), 5);
    endTurn(s);
    expect(weak.hp).toBe(10);
    expect(weak.maxHp).toBe(10);
    expect(weak.attack).toBe(2);
  });
  it("Yan Hui, when he dies, gives the General +10 HP and heals half of its HP", () => {
    const s = game();
    const general = summonUnit(s, 0, KOSHI, 3)!;
    general.hp = 10;
    const yan = summonUnit(s, 0, YAN_HUI, 2)!;
    hurtUnit(s, 0, yan, 999, null, 1);
    expect(general.maxHp).toBe(KOSHI.hp + 10);
    expect(general.hp).toBe(10 + 10 + Math.floor(((KOSHI.hp + 10) * 50) / 100));
  });
  it("units heal when they die: the novice heals the most wounded ally, not the weakest", () => {
    const s = game();
    const novice = summonUnit(s, 0, NOVICE, 1)!;
    const small = summonUnit(s, 0, plain("small", 1, 3), 2)!;
    const hurt = summonUnit(s, 0, plain("hurt", 10, 40), 3)!;
    hurt.hp = 20;
    hurtUnit(s, 0, novice, 999, null, 1);
    expect(hurt.hp).toBe(30);
    expect(small.hp).toBe(3);
  });
  it("the apothecary heals every ally by 8 when he dies", () => {
    const s = game();
    const monk = summonUnit(s, 0, APOTHECARY, 1)!;
    const a = summonUnit(s, 0, plain("a", 1, 30), 2)!;
    const b = summonUnit(s, 0, plain("b", 1, 30), 4)!;
    a.hp = 10;
    b.hp = 25;
    hurtUnit(s, 0, monk, 999, null, 1);
    expect(a.hp).toBe(18);
    expect(b.hp).toBe(30);
  });
  it("Zengzi gives +5 HP to his neighbours", () => {
    const s = game();
    summonUnit(s, 0, ZENGZI, 2);
    const next = summonUnit(s, 0, plain("n", 1, 10), 3)!;
    expect(next.maxHp).toBe(15);
  });
  it("Mencius gives +5 attack to whoever is healed", () => {
    const s = game();
    summonUnit(s, 0, MENCIUS, 2);
    const hurt = summonUnit(s, 0, plain("h", 10, 30), 3)!;
    hurt.hp = 10;
    s.players[0].hand = [TEA_CEREMONY];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(hurt.hp).toBe(25);
    expect(hurt.attack).toBe(15);
  });
  it("the tea house heals the most wounded ally 5 each turn, and nobody when none is wounded", () => {
    const s = game();
    const hurt = summonUnit(s, 0, plain("h", 10, 30), 3)!;
    hurt.hp = 20;
    s.players[0].hand = [TEAHOUSE];
    playCard(s, 0, 0, undefined, undefined);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(hurt.hp).toBe(25);
  });
  it("the Analects buff an ally (+8 attack, +10 HP) and draw 2 cards", () => {
    const s = game();
    const ally = summonUnit(s, 0, plain("a", 10, 20), 3)!;
    s.players[0].hand = [ANALECTS];
    const before = s.players[0].hand.length + s.players[0].deck.length;
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 3 });
    expect(ally.attack).toBe(18);
    expect(ally.maxHp).toBe(30);
    expect(s.players[0].hand.length).toBe(2);
    expect(s.players[0].hand.length + s.players[0].deck.length).toBe(before - 1);
  });
});

describe("a champion is stronger than the base deck of its archetype, not by too much", () => {
  it("Confu wins between 55% and 75% against Tomoe's base deck", async () => {
    const { playDuel } = await import("./ai");
    const tomoe = starterDeckOf("gen-tomoe")!;
    let wins = 0;
    const n = 200;
    for (let i = 0; i < n; i++) {
      const first = i % 2 === 0;
      const r = playDuel(newGame(first ? [CONFU_DECK, tomoe] : [tomoe, CONFU_DECK], 9000 + i));
      if (r.winner === (first ? 0 : 1)) wins++;
    }
    expect(wins / n).toBeGreaterThan(0.55);
    expect(wins / n).toBeLessThan(0.75);
  });
});
describe("Hippo gras and Lyn Cena", () => {
  it("both decks are legal; Lyn has no General", () => {
    expect(validateDeck(HIPPO_DECK)).toEqual([]);
    expect(validateDeck(LYN_DECK)).toEqual([]);
    expect(LYN_DECK.some((c) => c.rank === "general")).toBe(false);
  });
  it("Ipokura makes the weakest ally 4 HP bigger for each spell cast", () => {
    const s = game();
    summonUnit(s, 0, IPOKURA, 3);
    const weak = summonUnit(s, 0, plain("weak", 2, 5), 1)!;
    summonUnit(s, 0, plain("big", 20, 40), 5);
    s.players[0].hand = [HERBS, HERBS];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 5 });
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 5 });
    expect(weak.maxHp).toBe(13);
  });
  it("the herbalist heals herself 4 when a spell is cast", () => {
    const s = game();
    const herb = summonUnit(s, 0, HERBALIST, 2)!;
    const target = summonUnit(s, 0, plain("t", 1, 30), 4)!;
    herb.hp -= 10;
    s.players[0].hand = [HERBS];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 4 });
    expect(herb.hp).toBe(herb.maxHp - 6);
    expect(target.hp).toBe(30);
  });
  it("against Tomoe's base deck: Confu 55-75%, and each pupil below Confu", async () => {
    const { playDuel } = await import("./ai");
    const tomoe = starterDeckOf("gen-tomoe")!;
    const rate = (deck: CardDef[]): number => {
      let w = 0;
      const n = 200;
      for (let i = 0; i < n; i++) {
        const first = i % 2 === 0;
        const r = playDuel(newGame(first ? [deck, tomoe] : [tomoe, deck], 9000 + i));
        if (r.winner === (first ? 0 : 1)) w++;
      }
      return w / n;
    };
    const [confu, hippo, lyn] = [rate(CONFU_DECK), rate(HIPPO_DECK), rate(LYN_DECK)];
    expect(confu).toBeGreaterThan(hippo);
    expect(confu).toBeGreaterThan(lyn);
    expect(hippo).toBeGreaterThan(0.35);
    expect(lyn).toBeLessThan(0.65);
  });
});

describe("the champions' cards respect the rarity chart (stat points per energy, docs/design/15)", () => {
  const MAX = { D: 20, C: 25, B: 30, A: 35, S: Infinity } as const;
  it("every ordinary unit fits the points allowed by its tier (Generals follow their own rule)", () => {
    for (const def of CHAMPION_CARDS) {
      if (def.kind === "spell" || def.kind === "building" || def.rank === "general") continue;
      const card = COLLECTION.find((c) => c.id === def.id)!;
      const points = (card.attack + card.hp) / card.cost;
      expect(points, `${card.name}: ${points.toFixed(1)} pts/energy, tier ${tierOf(card)}`).toBeLessThanOrEqual(MAX[tierOf(card)]);
    }
  });
});
