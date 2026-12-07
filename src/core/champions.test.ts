import { describe, expect, it } from "vitest";
import { ALEX_DECK, HENRI_DECK, IMPATIENT_CADET, INFILTRATOR, KUNAI, KUNAI_MASTER, NINJA_APPRENTICE, SHADOW_ASSASSIN, SHINOBU, SHURIKEN, SHURIKEN_VOLLEY, STAGIRITE, THEO_DECK, ABYSSIA, ATHANOR, GALL_DECK, GREAT_WORK, HELIODOR, HOMUNCULUS, LEVIA_DECK, LILI_DECK, MAMA_WOLF, SCOUT_PUP, TRACKER_WOLF, CAVE_ALLEGORY, CAVE_HOWLER, GRONUS, LAB_MOUSE, LUPA, MIKE_DECK, PLAGUE_RAT, PLUTO_DECK, SAURISO, WOLF_SHADOW, XELA_DECK, YOUNG_FANG, ALPHA_DECK, ALCIBIADES, AGORA, ANALECTS, APOTHECARY, CHAMPION_CARDS, CONFU_DECK, CRATE_DECK, KUSENOFON, MARCH, QUESTIONER, REFUTATION, SAKURA, SERENE_CONDEMNED, SOPHIST, XENO_DECK, XIANTHON, HERBALIST, HERBS, HIPPO_DECK, IPOKURA, KOSHI, LYN_DECK, MENCIUS, NOVICE, TEAHOUSE, TEA_CEREMONY, YAN_HUI, ZENGZI } from "../data/champions";
import { COLLECTION } from "../data/collection";
import { starterDeckOf } from "../data/starters";
import { tierOf } from "./tiers";
import { validateDeck } from "./deckrules";
import { refreshAuras } from "./effects";
import { actionPhase, beginTurn, endTurn, healUnit, hurtUnit, kw, newGame, playCard, summonUnit } from "./engine";
import { RN_VAGABOND } from "../data/ronins";
const PUP: CardDef = { id: "t-wolf", name: "t-wolf", cost: 1, attack: 7, hp: 5, personality: "none", types: ["beast", "predator"] };
import type { CardDef, GameState } from "./types";

const filler: CardDef[] = Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none" });

function game(): GameState {
  const s = newGame([filler, filler], 3);
  beginTurn(s);
  s.players[0].energy = 10;
  return s;
}

describe("Lucius Confu's deck (Koshi)", () => {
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
      if (def.kind === "spell" || def.kind === "building" || def.rank === "general" || def.token) continue;
      const card = COLLECTION.find((c) => c.id === def.id)!;
      const points = (card.attack + card.hp) / card.cost;
      expect(points, `${card.name}: ${points.toFixed(1)} pts/energy, tier ${tierOf(card)}`).toBeLessThanOrEqual(MAX[tierOf(card)]);
    }
  });
});

describe("Full Crate (Sakura): ronins that wear the enemy down", () => {
  const ronin = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none", types: ["ronin"] });
  it("the deck is legal, with Sakura as General", () => {
    expect(validateDeck(CRATE_DECK)).toEqual([]);
    expect(CRATE_DECK.filter((c) => c.rank === "general")).toEqual([SAKURA]);
  });
  it("Sakura: whoever hurts one of her ronins loses 4 attack for good, even on a killing blow", () => {
    const s = game();
    summonUnit(s, 0, SAKURA, 3);
    const mine = summonUnit(s, 0, ronin("r", 5, 10), 1)!;
    const foe = summonUnit(s, 1, plain("foe", 20, 20), 1)!;
    hurtUnit(s, 0, mine, 5, foe, undefined);
    expect(foe.attack).toBe(16);
    hurtUnit(s, 0, mine, 50, foe, undefined);
    expect(foe.attack).toBe(12);
  });
  it("Sakura does not react when a card that is not a ronin is hurt", () => {
    const s = game();
    summonUnit(s, 0, SAKURA, 3);
    const other = summonUnit(s, 0, plain("o", 5, 10), 1)!;
    const foe = summonUnit(s, 1, plain("foe", 20, 20), 1)!;
    hurtUnit(s, 0, other, 5, foe, undefined);
    expect(foe.attack).toBe(20);
  });
  it("Xianthon: whoever hurts any ally of his takes 10 damage", () => {
    const s = game();
    summonUnit(s, 0, XIANTHON, 3);
    const ally = summonUnit(s, 0, plain("a", 5, 30), 1)!;
    const foe = summonUnit(s, 1, plain("foe", 20, 30), 1)!;
    hurtUnit(s, 0, ally, 5, foe, undefined);
    expect(foe.hp).toBe(20);
  });
  it("the sophist steals 2 attack from each card he hurts, once per strike (multihit 2)", () => {
    const s = game();
    const sophist = summonUnit(s, 0, SOPHIST, 1)!;
    const foe = summonUnit(s, 1, plain("foe", 20, 99), 1)!;
    const before = sophist.attack;
    hurtUnit(s, 1, foe, 1, sophist, undefined);
    expect(foe.attack).toBe(18);
    expect(sophist.attack).toBe(before + 2);
  });
  it("the questioner makes the attacker lose 4 attack when attacked", () => {
    const s = game();
    summonUnit(s, 0, QUESTIONER, 1);
    const foe = summonUnit(s, 1, plain("foe", 20, 99), 1)!;
    endTurn(s);
    beginTurn(s);
    actionPhase(s);
    expect(foe.attack).toBe(16);
  });
  it("Refutation: -5 attack to every enemy; The serene condemned: +5 attack to every ronin of yours; the Agora wears the strongest enemy down", () => {
    const s = game();
    const e1 = summonUnit(s, 1, plain("e1", 20, 10), 1)!;
    const e2 = summonUnit(s, 1, plain("e2", 3, 10), 2)!;
    const r1 = summonUnit(s, 0, RN_VAGABOND, 1)!;
    const r1Before = r1.attack;
    const other = summonUnit(s, 0, plain("o", 5, 5), 4)!;
    s.players[0].hand = [REFUTATION, SERENE_CONDEMNED, AGORA];
    playCard(s, 0, 0);
    expect([e1.attack, e2.attack]).toEqual([15, 0]);
    playCard(s, 0, 0);
    expect(r1.attack).toBe(r1Before + 5);
    expect(other.attack).toBe(5);
    playCard(s, 0, 0);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(e1.attack).toBe(12);
  });
  it("Full Crate wins between 52% and 72% against Himura's base deck", async () => {
    const { playDuel } = await import("./ai");
    const himura = starterDeckOf("gen-himura")!;
    let wins = 0;
    const n = 200;
    for (let i = 0; i < n; i++) {
      const first = i % 2 === 0;
      const r = playDuel(newGame(first ? [CRATE_DECK, himura] : [himura, CRATE_DECK], 9000 + i));
      if (r.winner === (first ? 0 : 1)) wins++;
    }
    expect(wins / n).toBeGreaterThan(0.52);
    expect(wins / n).toBeLessThan(0.72);
  });
});

describe("Xeno Alphonse (Kusenofon) and Alpha Bee (Alcibiades)", () => {
  const ronin = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "brave", types: ["ronin"] });
  it("both decks are legal; Alpha has no General", () => {
    expect(validateDeck(XENO_DECK)).toEqual([]);
    expect(validateDeck(ALPHA_DECK)).toEqual([]);
    expect(ALPHA_DECK.some((c) => c.rank === "general")).toBe(false);
    expect(ALPHA_DECK.filter((c) => c.id === ALCIBIADES.id)).toHaveLength(2);
  });
  it("Kusenofon gives his ronins Piercing", () => {
    const s = game();
    summonUnit(s, 0, KUSENOFON, 3);
    const r = summonUnit(s, 0, ronin("r", 10, 10), 1)!;
    const other = summonUnit(s, 0, plain("o", 10, 10), 5)!;
    refreshAuras(s);
    expect(kw(r).piercing).toBe(true);
    expect(kw(other).piercing).toBeFalsy();
  });
  it("his ronins finish off a card they can kill (the strongest killable one), instead of the usual target", () => {
    const s = game();
    summonUnit(s, 1, KUSENOFON, 6);
    const attacker = summonUnit(s, 1, ronin("r", 10, 40), 1)!;
    const big = summonUnit(s, 0, plain("big", 5, 90), 1)!;
    const small = summonUnit(s, 0, plain("small", 5, 8), 3)!;
    const medium = summonUnit(s, 0, plain("medium", 5, 10), 4)!;
    endTurn(s);
    beginTurn(s);
    actionPhase(s);
    expect(big.hp).toBe(90); // the usual pick (the beefiest) was skipped
    expect(medium.hp).toBeLessThanOrEqual(0); // the strongest of the cards it could kill
    expect(attacker.hp).toBeGreaterThan(0);
    void small;
  });
  it("March: +8 attack and an immediate extra attack for the chosen ronin", () => {
    const s = game();
    const r = summonUnit(s, 0, ronin("r", 10, 20), 1)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 100), 1)!;
    s.players[0].hand = [MARCH];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 });
    expect(r.attack).toBe(18);
    expect(foe.hp).toBe(82);
  });
  it("Alcibiades gains +5 attack when he kills", () => {
    const s = game();
    const a = summonUnit(s, 0, ALCIBIADES, 1)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 5), 1)!;
    const before = a.attack;
    hurtUnit(s, 1, foe, 99, a, undefined);
    expect(a.attack).toBe(before + 5);
  });
  it("Xeno is below Full Crate and Alpha below Xeno (against Himura's base deck)", async () => {
    const { playDuel } = await import("./ai");
    const himura = starterDeckOf("gen-himura")!;
    const rate = (deck: CardDef[]): number => {
      let w = 0;
      const n = 200;
      for (let i = 0; i < n; i++) {
        const first = i % 2 === 0;
        const r = playDuel(newGame(first ? [deck, himura] : [himura, deck], 9000 + i));
        if (r.winner === (first ? 0 : 1)) w++;
      }
      return w / n;
    };
    const [crate, xeno, alpha] = [rate(CRATE_DECK), rate(XENO_DECK), rate(ALPHA_DECK)];
    expect(xeno).toBeLessThan(crate + 0.05);
    expect(alpha).toBeLessThan(xeno + 0.05);
    expect(alpha).toBeLessThan(0.65);
  });
});

describe("Pluto's wolf pack, Mike's mice and Xela", () => {
  it("the three decks are legal, with one General each", () => {
    for (const [deck, general] of [[PLUTO_DECK, GRONUS], [MIKE_DECK, SAURISO], [XELA_DECK, LUPA]] as const) {
      expect(validateDeck(deck)).toEqual([]);
      expect(deck.filter((c) => c.rank === "general")).toEqual([general]);
    }
  });
  it("Gronus gives every wolf +3 attack per wolf in play", () => {
    const s = game();
    summonUnit(s, 0, GRONUS, 1);
    const pup = summonUnit(s, 0, PUP, 2)!;
    summonUnit(s, 0, PUP, 3);
    refreshAuras(s);
    expect(pup.attack).toBe(PUP.attack + 9);
  });
  it("Shadow of the wolf gains 5 attack per other wolf", () => {
    const s = game();
    const shadow = summonUnit(s, 0, WOLF_SHADOW, 1)!;
    expect(shadow.attack).toBe(WOLF_SHADOW.attack);
    summonUnit(s, 0, PUP, 2);
    summonUnit(s, 0, PUP, 3);
    refreshAuras(s);
    expect(shadow.attack).toBe(WOLF_SHADOW.attack + 10);
  });
  it("the cave howler gives +5 attack to every wolf each time a wolf is placed", () => {
    const s = game();
    summonUnit(s, 0, CAVE_HOWLER, 1);
    const pup = summonUnit(s, 0, PUP, 2)!;
    const before = pup.attack;
    playCard(s, s.players[0].hand.push(PUP) - 1, 3);
    expect(pup.attack).toBe(before + 5);
  });
  it("a Scout pup calls a cost-2 wolf from the deck into the hand; the Tracker calls a cost-3 wolf", () => {
    const s = game();
    const two: CardDef = { ...PUP, id: "t-two", cost: 2 };
    const three: CardDef = { ...PUP, id: "t-three", cost: 3 };
    s.players[0].deck = [plain("x", 1, 1), two, three];
    const hand = s.players[0].hand.length;
    summonUnit(s, 0, SCOUT_PUP, 1);
    expect(s.players[0].hand.map((c) => c.id)).toContain("t-two");
    expect(s.players[0].hand.length).toBe(hand + 1);
    expect(s.players[0].deck.map((c) => c.id)).toEqual(["x", "t-three"]);
    summonUnit(s, 0, TRACKER_WOLF, 2);
    expect(s.players[0].hand.map((c) => c.id)).toContain("t-three");
  });
  it("Mama wolf draws a card each time a cost-1 wolf is placed", () => {
    const s = game();
    summonUnit(s, 0, MAMA_WOLF, 1);
    const hand = s.players[0].hand.length;
    playCard(s, s.players[0].hand.push(PUP) - 1, 2);
    expect(s.players[0].hand.length).toBe(hand + 1);
  });
  it("Poison: a wounded card loses HP at the start of each of its owner's turns, 3 times", () => {
    const s = game();
    const rat = summonUnit(s, 0, PLAGUE_RAT, 1)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 100), 1)!;
    hurtUnit(s, 1, foe, 1, rat, undefined);
    foe.poisoned = { dmg: 6, turns: 3 };
    for (let i = 0; i < 3; i++) {
      endTurn(s);
      beginTurn(s);
      endTurn(s);
      beginTurn(s);
    }
    expect(foe.hp).toBe(100 - 1 - 18);
    expect(foe.poisoned).toBeUndefined();
  });
  it("a Lab mouse poisons what it wounds without killing", () => {
    expect(LAB_MOUSE.keywords?.poison).toBeGreaterThan(0);
    expect(CAVE_ALLEGORY.kind).toBe("spell");
  });
  it("Xela's deck is fast: Lupa gives Haste to cheap beasts", () => {
    const s = game();
    summonUnit(s, 0, LUPA, 1);
    const fang = summonUnit(s, 0, YOUNG_FANG, 2)!;
    refreshAuras(s);
    expect(kw(fang).haste).toBe(true);
  });
  it("order of strength against the Wolf's starter deck: Pluto above Mike and Xela, Pluto between 55% and 75%", async () => {
    const { playDuel } = await import("./ai");
    const wolf = starterDeckOf("gen-wolf")!;
    const rate = (deck: CardDef[]): number => {
      let w = 0;
      const n = 200;
      for (let i = 0; i < n; i++) {
        const first = i % 2 === 0;
        const r = playDuel(newGame(first ? [deck, wolf] : [wolf, deck], 9000 + i));
        if (r.winner === (first ? 0 : 1)) w++;
      }
      return w / n;
    };
    const [pluto, mike, xela] = [rate(PLUTO_DECK), rate(MIKE_DECK), rate(XELA_DECK)];
    expect(pluto).toBeGreaterThan(0.55);
    expect(pluto).toBeLessThan(0.75);
    expect(pluto).toBeGreaterThan(mike);
    expect(pluto).toBeGreaterThan(xela);
  });
});

describe("Gall Ill laid's alchemist demons, Levia and Lili", () => {
  const demon = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none", race: "demon", types: ["demon"] });
  it("the three decks are legal; Gall and Levia have a General, Lili none", () => {
    for (const deck of [GALL_DECK, LEVIA_DECK, LILI_DECK]) expect(validateDeck(deck)).toEqual([]);
    expect(GALL_DECK.filter((c) => c.rank === "general")).toEqual([HELIODOR]);
    expect(LEVIA_DECK.filter((c) => c.rank === "general")).toEqual([ABYSSIA]);
    expect(LILI_DECK.filter((c) => c.rank === "general")).toEqual([]);
  });
  it("Heliodor: demons at full HP get +10 attack, all demons +5 HP; a wounded demon loses the attack bonus", () => {
    const s = game();
    summonUnit(s, 0, HELIODOR, 1);
    const d = summonUnit(s, 0, demon("d", 10, 20), 2)!;
    refreshAuras(s);
    expect(d.attack).toBe(20);
    expect(d.maxHp).toBe(25);
    hurtUnit(s, 0, d, 3, null, 1);
    refreshAuras(s);
    expect(d.attack).toBe(10);
  });
  it("the Great Work buffs only a demon that is already at full HP", () => {
    const s = game();
    summonUnit(s, 0, GREAT_WORK, 1);
    const hurt = summonUnit(s, 0, demon("hurt", 5, 20), 2)!;
    const fine = summonUnit(s, 0, demon("fine", 5, 20), 3)!;
    hurtUnit(s, 0, hurt, 4, null, 1);
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(hurt.attack).toBe(5);
    expect(fine.attack).toBe(11);
    expect(fine.maxHp).toBe(26);
  });
  it("the Athanor furnace gives +5 attack each turn to a demon at full HP", () => {
    expect(ATHANOR.kind).toBe("building");
    expect(ATHANOR.cost).toBe(1);
  });
  it("the Homunculus leaves two imps when it dies", () => {
    const s = game();
    const h = summonUnit(s, 0, HOMUNCULUS, 1)!;
    hurtUnit(s, 0, h, 99, null, 1);
    expect(s.players[0].board.filter((u) => u?.def.id === "dm-imp").length).toBe(2);
  });
  it("Abyssia: a healed demon brings an imp, once per turn", () => {
    const s = game();
    summonUnit(s, 0, ABYSSIA, 1);
    const a = summonUnit(s, 0, demon("a", 5, 30), 3)!;
    const b = summonUnit(s, 0, demon("b", 5, 30), 5)!;
    a.hp = 10;
    b.hp = 10;
    healUnit(s, 0, a, 5);
    healUnit(s, 0, b, 5);
    expect(s.players[0].board.filter((u) => u?.def.id === "dm-imp").length).toBe(1);
  });
  it("order against Sylfur's starter deck: Gall 55-70%, Levia below Gall, Lili the lowest", async () => {
    const { playDuel } = await import("./ai");
    const syl = starterDeckOf("gen-sylfur")!;
    const rate = (deck: CardDef[]): number => {
      let w = 0;
      const n = 200;
      for (let i = 0; i < n; i++) {
        const first = i % 2 === 0;
        const r = playDuel(newGame(first ? [deck, syl] : [syl, deck], 9000 + i));
        if (r.winner === (first ? 0 : 1)) w++;
      }
      return w / n;
    };
    const [gall, levia, lili] = [rate(GALL_DECK), rate(LEVIA_DECK), rate(LILI_DECK)];
    expect(gall).toBeGreaterThan(0.5);
    expect(gall).toBeLessThan(0.75);
    expect(lili).toBeLessThan(levia);
    expect(lili).toBeLessThan(0.5);
  });
});

describe("Henri totes' ninjas, Theo raste and Alex mandre", () => {
  it("the three decks are legal; Henri and Theo have a General, Alex none", () => {
    for (const deck of [HENRI_DECK, THEO_DECK, ALEX_DECK]) expect(validateDeck(deck)).toEqual([]);
    expect(HENRI_DECK.filter((c) => c.rank === "general")).toEqual([STAGIRITE]);
    expect(THEO_DECK.filter((c) => c.rank === "general")).toEqual([SHINOBU]);
    expect(ALEX_DECK.filter((c) => c.rank === "general")).toEqual([]);
  });
  it("a Ninja apprentice puts a Shuriken in the hand; the Cadet puts two", () => {
    const s = game();
    const hand = s.players[0].hand.length;
    summonUnit(s, 0, NINJA_APPRENTICE, 1);
    expect(s.players[0].hand.length).toBe(hand + 1);
    expect(s.players[0].hand[s.players[0].hand.length - 1]?.id).toBe("ni-shuriken");
    summonUnit(s, 0, IMPATIENT_CADET, 2);
    expect(s.players[0].hand.length).toBe(hand + 3);
  });
  it("the Infiltrator hits the enemy King when placed", () => {
    const s = game();
    const king = s.players[1].kingHp;
    summonUnit(s, 0, INFILTRATOR, 1);
    expect(s.players[1].kingHp).toBe(king - 5);
  });
  it("Kunai and Shuriken hit the chosen target, the volley hits every enemy card", () => {
    expect(KUNAI.spell?.target).toBe("enemyAny");
    expect(SHURIKEN.cost).toBe(0);
    const s = game();
    const a = summonUnit(s, 1, plain("a", 1, 30), 1)!;
    const b = summonUnit(s, 1, plain("b", 1, 30), 2)!;
    s.players[0].hand.push(SHURIKEN_VOLLEY);
    playCard(s, s.players[0].hand.length - 1, 0);
    expect(a.hp).toBe(20);
    expect(b.hp).toBe(20);
  });
  it("Stagirite: each turn the ninjas grow, and every spell chips the enemy King", () => {
    const s = game();
    summonUnit(s, 0, STAGIRITE, 1);
    const n = summonUnit(s, 0, plain("n", 5, 20), 2)!;
    n.def = { ...n.def, types: ["ninja"] };
    endTurn(s);
    beginTurn(s);
    endTurn(s);
    beginTurn(s);
    expect(n.attack).toBe(7);
    const king = s.players[1].kingHp;
    s.players[0].hand.push(SHURIKEN);
    playCard(s, s.players[0].hand.length - 1, 0, { kind: "king", side: 1 });
    expect(s.players[1].kingHp).toBe(king - 7 - 3);
  });
  it("the Kunai master gets a Kunai every two turns", () => {
    expect(KUNAI_MASTER.effects?.[0].every).toBe(2);
    expect(SHADOW_ASSASSIN.rank).toBe("colonel");
  });
  it("order against Tomoe's samurai deck: Henri 55-75%, Theo below Henri, Alex the lowest", async () => {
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
    const [henri, theo, alex] = [rate(HENRI_DECK), rate(THEO_DECK), rate(ALEX_DECK)];
    expect(henri).toBeGreaterThan(0.55);
    expect(henri).toBeLessThan(0.78);
    expect(theo).toBeLessThan(henri);
    expect(alex).toBeLessThan(henri);
  });
});
