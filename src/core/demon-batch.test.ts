import { describe, expect, it } from "vitest";
import * as D from "../data/demons";
import { COLLECTION } from "../data/collection";
import { archetypeOf } from "../data/sets";
import { kw, actionPhase, beginTurn, isDeploying, endTurn, hurtKing, hurtUnit, newGame, offer, playCard, summonUnit } from "./engine";
import { tierOf } from "./tiers";
import type { CardDef, GameState } from "./types";

const filler: CardDef[] = Array.from({ length: 40 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "none" });
const demonCard = (id: string, attack: number, hp: number): CardDef => ({ ...plain(id, attack, hp), race: "demon", types: ["demon"] });
function game(deck0: CardDef[] = filler): GameState {
  const s = newGame([deck0, filler], 3);
  beginTurn(s);
  s.players[0].energy = 20;
  s.players[0].turnsPlayed = 5;
  return s;
}

/** Both players play a turn; back to side 0 at the start of its next turn. */
const round = (s: GameState) => {
  endTurn(s);
  beginTurn(s);
  endTurn(s);
  beginTurn(s);
};

describe("demon batch: the sins and Kikth", () => {
  it("7 sin Generals in the collection, demons, tiers A and S", () => {
    expect(D.DEMON_EXTRA_CARDS).toHaveLength(48);
    const sins = [D.LUCIFER, D.SATAN, D.BELZEBUTH, D.MAMMON, D.LEVIATHAN, D.BELIAL, D.KIKTH];
    for (const x of sins) {
      const c = COLLECTION.find((y) => y.id === x.id)!;
      expect(archetypeOf(c)?.label, x.name).toBe("Démons");
      expect(c.rank).toBe("general");
      expect(["A", "S"]).toContain(tierOf(c));
    }
    expect([D.LUCIFER, D.SATAN, D.BELZEBUTH, D.KIKTH].map((c) => tierOf(c))).toEqual(["S", "S", "S", "S"]);
  });
  it("Lucifer (from the deck): demons +15 ATK while the king is above 75 %, and the king cannot be healed", () => {
    const s = game([D.LUCIFER, ...filler]);
    const d = summonUnit(s, 0, demonCard("d", 10, 30), 2)!;
    const other = summonUnit(s, 0, plain("o", 10, 30), 3)!;
    hurtKing(s, 0, 1); // still above 75 %: a refresh happens after the event chain
    expect(d.attack).toBe(25);
    expect(other.attack).toBe(10);
    const heal: CardDef = { ...plain("h", 0, 0), kind: "spell", spell: { do: [{ kind: "heal", to: "ownKing", amount: 20 }] } };
    s.players[0].hand = [heal];
    const before = s.players[0].kingHp;
    playCard(s, 0, 0);
    expect(s.players[0].kingHp).toBe(before);
    hurtKing(s, 0, 70); // 249 -> 179, below 75 % of 250
    expect(d.attack).toBe(10);
  });
  it("Satan: when the king is hit, he and the other demons gain 10 ATK and he attacks again", () => {
    const s = game();
    const satan = summonUnit(s, 0, D.SATAN, 3)!;
    const d = summonUnit(s, 0, demonCard("d", 10, 30), 2)!;
    const foe = summonUnit(s, 1, plain("e", 1, 500), 3)!;
    satan.deployedOn = -5;
    hurtKing(s, 0, 5);
    expect(satan.attack).toBe(70);
    expect(d.attack).toBe(20);
    expect(foe.hp + s.players[1].kingHp).toBeLessThan(500 + s.startKingHp); // it struck something
  });
  it("Belzébuth devours his neighbours at the start of his turn", () => {
    const s = game();
    summonUnit(s, 0, D.BELZEBUTH, 3);
    const n = summonUnit(s, 0, plain("n", 10, 20), 2)!;
    expect(n).toBeTruthy();
    round(s);
    const b = s.players[0].board[3]!;
    expect(b.attack).toBe(50);
    expect(s.players[0].board[2]).toBeNull();
  });
  it("Mammon: +1 energy per allied demon that dies", () => {
    const s = game();
    summonUnit(s, 0, D.MAMMON, 3);
    const d = summonUnit(s, 0, demonCard("d", 1, 5), 2)!;
    const o = summonUnit(s, 0, plain("o", 1, 5), 4)!;
    s.players[0].energy = 0;
    hurtUnit(s, 0, d, 99, null, 1);
    expect(s.players[0].energy).toBe(1);
    hurtUnit(s, 0, o, 99, null, 1);
    expect(s.players[0].energy).toBe(1);
  });
  it("Léviathan grows by 8/8 when an enemy dies", () => {
    const s = game();
    const l = summonUnit(s, 0, D.LEVIATHAN, 3)!;
    const e = summonUnit(s, 1, plain("e", 1, 5), 2)!;
    hurtUnit(s, 1, e, 99, null, 0);
    expect(l.attack).toBe(48);
    expect(l.maxHp).toBe(108);
  });
  it("Bélial drains 20 % of every enemy's attack at the start of his turn", () => {
    const s = game();
    summonUnit(s, 0, D.BELIAL, 3);
    const e = summonUnit(s, 1, plain("e", 50, 50), 2)!;
    round(s);
    expect(e.attack).toBe(40);
  });
  it("Kikth: on the board the opponent discards a card each of your turns; from the deck each discard costs their king 8", () => {
    const s = game();
    summonUnit(s, 0, D.KIKTH, 3);
    s.players[1].graveyard = [];
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1), plain("c", 1, 1)];
    endTurn(s);
    beginTurn(s); // side 1 draws one card on its own turn
    const handAfterOwnTurn = s.players[1].hand.length;
    endTurn(s);
    beginTurn(s); // start of side 0's turn: the opponent discards 1
    expect(s.players[1].hand.length).toBe(handAfterOwnTurn - 1);
    expect(s.players[1].graveyard).toHaveLength(1);
    const t = game([D.KIKTH, ...filler]);
    t.players[1].hand = [plain("x", 1, 1)];
    const king = t.players[1].kingHp;
    t.players[0].hand = [D.EMPTY_HAND];
    playCard(t, 0, 0);
    expect(t.players[1].hand).toHaveLength(0);
    expect(t.players[1].kingHp).toBe(king - 8); // one card to discard, one hit
  });
});

describe("demon batch: lot C", () => {
  const lotC = [D.DREAM_THIEF, D.PICKPOCKET, D.ARCHIVE_CERBERUS, D.EMPTY_HAND, D.NIGHTMARE, D.ALTAR_OF_OBLIVION, D.POSSESSED, D.GARGOYLE, D.ASH_PACT, D.BRAZIER, D.SOUL_MERCHANT, D.HELLHOUND, D.INSATIABLE_HUNGER, D.MORGUL, D.NYX, D.OSE, D.VASSAGO, D.GAAP, D.FURFUR];
  it("19 new demons with Romain's tiers", () => {
    expect(lotC).toHaveLength(19);
    for (const x of lotC) expect(archetypeOf(COLLECTION.find((y) => y.id === x.id)!)?.label, x.name).toBe("Démons");
    expect(tierOf(D.PICKPOCKET)).toBe("A");
    expect(tierOf(D.ALTAR_OF_OBLIVION)).toBe("A");
    expect(tierOf(D.EMPTY_HAND)).toBe("B");
    expect(tierOf(D.DREAM_THIEF)).toBe("C");
    expect(tierOf(D.MORGUL)).toBe("C");
    expect([D.MORGUL, D.VASSAGO, D.GAAP, D.FURFUR].every((c) => c.rank === "colonel")).toBe(true);
  });
  it("Voleur de songes, Main vide and Cauchemar make the opponent discard", () => {
    const s = game();
    const hand = (n: number) => (s.players[1].hand = Array.from({ length: n }, (_, i) => plain(`h${i}`, 1, 1)));
    hand(5);
    summonUnit(s, 0, D.DREAM_THIEF, 3);
    expect(s.players[1].hand).toHaveLength(4);
    s.players[0].hand = [D.EMPTY_HAND];
    const mine = s.players[0].hand.length;
    playCard(s, 0, 0);
    expect(s.players[1].hand).toHaveLength(2);
    expect(s.players[0].hand.length).toBe(mine - 1 + 1); // the spell left, one card drawn
    const king = s.players[1].kingHp;
    s.players[0].hand = [D.NIGHTMARE];
    playCard(s, 0, 0);
    expect(s.players[1].hand).toHaveLength(1);
    expect(s.players[1].kingHp).toBe(king - 10);
  });
  it("Cerbère grows +5/+5 and Morgul draws when the opponent discards; Furfur gives energy", () => {
    const s = game();
    const c = summonUnit(s, 0, D.ARCHIVE_CERBERUS, 2)!;
    summonUnit(s, 0, D.MORGUL, 3);
    summonUnit(s, 0, D.FURFUR, 4);
    s.players[1].hand = [plain("a", 1, 1)];
    s.players[0].hand = [];
    s.players[0].energy = 0;
    s.players[0].deck = [plain("d1", 1, 1), plain("d2", 1, 1)];
    s.players[0].hand = [D.NIGHTMARE];
    s.players[0].energy = 2;
    playCard(s, 0, 0);
    expect(c.attack).toBe(35);
    expect(c.maxHp).toBe(39);
    expect(s.players[0].hand).toHaveLength(1); // Morgul drew
    expect(s.players[0].energy).toBe(1); // 2 - 2 (Nightmare) + 1 (Furfur)
  });
  it("Gaap makes the discard effects of the demons happen twice", () => {
    const s = game();
    const c = summonUnit(s, 0, D.ARCHIVE_CERBERUS, 2)!;
    summonUnit(s, 0, D.GAAP, 3);
    const before = c.attack; // Gaap's own discards already count twice
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1)];
    s.players[0].hand = [D.NIGHTMARE];
    playCard(s, 0, 0);
    expect(c.attack).toBe(before + 10); // one discard, doubled
  });
  it("Lutin pickpocket: discard once per turn when it hurts a card; Autel des oublis each turn", () => {
    const s = game();
    const p = summonUnit(s, 0, D.PICKPOCKET, 3)!;
    const foe = summonUnit(s, 1, plain("e", 1, 500), 3)!;
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1)];
    hurtUnit(s, 1, foe, 1, p, 0);
    hurtUnit(s, 1, foe, 1, p, 0);
    expect(s.players[1].hand).toHaveLength(1);
    const t = game();
    t.players[0].buildings[2] = { uid: 90, def: D.ALTAR_OF_OBLIVION, hp: 14, maxHp: 14 };
    t.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1), plain("c", 1, 1)];
    round(t);
    expect(t.players[1].hand.length).toBe(3 + 1 - 1); // drew on its own turn, discarded one
  });
  it("Nyx only discards when the opponent holds 4 cards or more", () => {
    const s = game();
    summonUnit(s, 0, D.NYX, 3);
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1)];
    s.players[1].graveyard = [];
    endTurn(s);
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1)];
    s.players[1].deck = [];
    endTurn(s);
    s.players[1].hand = [plain("a", 1, 1)];
    beginTurn(s);
    expect(s.players[1].hand).toHaveLength(1);
    endTurn(s);
    endTurn(s);
    s.players[1].hand = Array.from({ length: 4 }, (_, i) => plain(`h${i}`, 1, 1));
    beginTurn(s);
    expect(s.players[1].hand).toHaveLength(3);
  });
  it("Possédé, Gargouille, Brasero, Pacte de cendres", () => {
    const s = game();
    const p = summonUnit(s, 0, D.POSSESSED, 1)!;
    summonUnit(s, 0, D.GARGOYLE, 3);
    s.players[0].buildings[5] = { uid: 91, def: D.BRAZIER, hp: 12, maxHp: 12 };
    s.players[1].hand = [plain("a", 1, 1)];
    const king = s.players[1].kingHp;
    hurtUnit(s, 0, p, 99, null, 1);
    expect(s.players[1].hand).toHaveLength(0);
    expect(s.players[1].kingHp).toBe(king - 5 - 5); // Possédé's death + the Brazier
    const g = s.players[0].board[3]!;
    hurtUnit(s, 0, g, 999, null, 1);
    expect(s.players[0].board.filter((u) => u?.def.id === "dm-imp")).toHaveLength(2);
    const t = game();
    const d = summonUnit(t, 0, demonCard("d", 1, 5), 2)!;
    t.players[0].hand = [D.ASH_PACT];
    t.players[0].energy = 1;
    t.players[0].deck = [plain("x", 1, 1), plain("y", 1, 1)];
    playCard(t, 0, 0, { kind: "unit", side: 0, slot: 2 });
    expect(t.players[0].board[2]).toBeNull();
    expect(d.hp).toBeLessThanOrEqual(0);
    expect(t.players[0].hand).toHaveLength(2);
    expect(t.players[0].energy).toBe(1);
  });
  it("Marchand d'âmes refunds 1 energy, Ose draws on a sacrifice, Vassago draws once per turn, Faim insatiable draws 2 and discards 1", () => {
    const s = game();
    s.players[0].energy = 5;
    summonUnit(s, 0, D.SOUL_MERCHANT, 3);
    expect(s.players[0].energy).toBe(6);
    summonUnit(s, 0, D.OSE, 2);
    s.players[0].hand = [plain("sac", 1, 1)];
    s.players[0].deck = [plain("x", 1, 1), plain("y", 1, 1), plain("z", 1, 1), plain("w", 1, 1)];
    s.players[0].offered = false;
    offer(s, 0);
    expect(s.players[0].hand).toHaveLength(1);
    summonUnit(s, 0, D.VASSAGO, 4);
    const d1 = summonUnit(s, 0, demonCard("d1", 1, 5), 1)!;
    const d2 = summonUnit(s, 0, demonCard("d2", 1, 5), 5)!;
    s.players[0].hand = [];
    hurtUnit(s, 0, d1, 99, null, 1);
    hurtUnit(s, 0, d2, 99, null, 1);
    expect(s.players[0].hand).toHaveLength(1);
    s.players[0].hand = [D.INSATIABLE_HUNGER, plain("keep", 1, 1)];
    s.players[0].deck = [plain("x", 1, 1), plain("y", 1, 1)];
    playCard(s, 0, 0);
    expect(s.players[0].hand).toHaveLength(2); // keep + 2 drawn - 1 discarded
    expect(s.players[0].graveyard.length).toBeGreaterThan(0);
  });
  it("Chien de l'enfer has haste and lifesteal", () => {
    expect(D.HELLHOUND.keywords).toEqual({ haste: true, lifesteal: true });
  });
});

describe("demon batch: lot B", () => {
  const lotB = [D.PYRE_OF_THE_DAMNED, D.BLOOD_RITUAL, D.ECHO_OF_THE_DAMNED, D.LORD_OF_ASHES, D.BAAL, D.ASTAROTH, D.MARBAS, D.RONOVE, D.ZEPAR];
  it("9 new demons: B, except Rituel de sang (A)", () => {
    for (const x of lotB) expect(archetypeOf(COLLECTION.find((y) => y.id === x.id)!)?.label, x.name).toBe("Démons");
    for (const x of lotB) expect(tierOf(x), x.name).toBe(x === D.BLOOD_RITUAL ? "A" : "B");
    expect(D.BLOOD_RITUAL.cost).toBe(4);
  });
  it("Bûcher: 15 damage to a random enemy on each sacrifice", () => {
    const s = game();
    s.players[0].buildings[1] = { uid: 80, def: D.PYRE_OF_THE_DAMNED, hp: 16, maxHp: 16 };
    s.players[0].hand = [plain("sac", 1, 1)];
    const king = s.players[1].kingHp;
    offer(s, 0);
    expect(s.players[1].kingHp).toBe(king - 15);
  });
  it("Rituel de sang: the demon's attack hits every enemy, then it dies (death effect included)", () => {
    const s = game();
    const mika = summonUnit(s, 0, demonCard("d", 30, 10), 2)!;
    const e = summonUnit(s, 1, plain("e", 1, 100), 3)!;
    s.players[0].hand = [D.BLOOD_RITUAL];
    playCard(s, 0, 0, { kind: "unit", side: 0, slot: 2 });
    expect(e.hp).toBe(70);
    expect(s.players[0].board[2]).toBeNull();
    expect(mika.hp).toBeLessThanOrEqual(0);
  });
  it("Écho des damnés triggers every ally's death effect without killing them", () => {
    const s = game();
    summonUnit(s, 0, D.POSSESSED, 1);
    summonUnit(s, 0, D.POSSESSED, 5);
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1), plain("c", 1, 1)];
    const king = s.players[1].kingHp;
    s.players[0].hand = [D.ECHO_OF_THE_DAMNED];
    playCard(s, 0, 0);
    expect(s.players[1].kingHp).toBe(king - 10);
    expect(s.players[1].hand).toHaveLength(1);
    expect(s.players[0].board[1]).toBeTruthy();
  });
  it("Seigneur des cendres raises a demon and hits for 15 when he dies", () => {
    const s = game();
    const lord = summonUnit(s, 0, D.LORD_OF_ASHES, 3)!;
    s.players[0].graveyard = [demonCard("old", 5, 5), plain("human", 1, 1)];
    const king = s.players[1].kingHp;
    hurtUnit(s, 0, lord, 99, null, 1);
    expect(s.players[0].board.some((u) => u?.def.id === "old")).toBe(true);
    expect(s.players[1].kingHp).toBe(king - 15);
  });
  it("Baal (from the deck): 2 Imps on each sacrifice", () => {
    const s = game([D.BAAL, ...filler]);
    s.players[0].hand = [plain("sac", 1, 1)];
    offer(s, 0);
    expect(s.players[0].board.filter((u) => u?.def.id === "dm-imp")).toHaveLength(2);
  });
  it("Astaroth (from the deck): demons of cost 2+ leave an Imp, Imps do not", () => {
    const s = game([D.ASTAROTH, ...filler]);
    const d = summonUnit(s, 0, { ...demonCard("big", 1, 5), cost: 3 }, 3)!;
    hurtUnit(s, 0, d, 99, null, 1);
    const imps = () => s.players[0].board.filter((u) => u?.def.id === "dm-imp");
    expect(imps()).toHaveLength(1);
    hurtUnit(s, 0, imps()[0]!, 99, null, 1);
    expect(imps()).toHaveLength(0);
  });
  it("Marbas's death gives every demon +10/+10; Ronove raises a cheap demon each turn", () => {
    const s = game();
    const m = summonUnit(s, 0, D.MARBAS, 3)!;
    const d = summonUnit(s, 0, demonCard("d", 5, 5), 2)!;
    hurtUnit(s, 0, m, 999, null, 1);
    expect(d.attack).toBe(15);
    expect(d.maxHp).toBe(15);
    const t = game();
    summonUnit(t, 0, D.RONOVE, 3);
    t.players[0].graveyard = [demonCard("cheap", 5, 5), { ...demonCard("dear", 5, 5), cost: 5 }];
    round(t);
    expect(t.players[0].board.some((u) => u?.def.id === "cheap")).toBe(true);
    expect(t.players[0].board.some((u) => u?.def.id === "dear")).toBe(false);
  });
  it("Zepar: +2/+2 per card sacrificed so far, even sacrifices made before he came in; only him", () => {
    const s = game();
    const d = summonUnit(s, 0, demonCard("d", 5, 5), 2)!;
    s.players[0].hand = [plain("sac", 1, 1)];
    offer(s, 0);
    const z = summonUnit(s, 0, D.ZEPAR, 3)!;
    s.players[0].hand = [];
    actionPhase(s);
    expect(z.attack).toBe(22);
    expect(z.maxHp).toBe(22);
    expect(d.attack).toBe(5);
  });
});

describe("demon batch: lot A", () => {
  it("tiers: Moloch, Dantalion, Grand Sabbat A; Porte des Enfers S", () => {
    expect([D.MOLOCH, D.DANTALION, D.GRAND_SABBAT, D.HELLGATE].map((c) => tierOf(c))).toEqual(["A", "A", "A", "S"]);
    for (const x of [D.MOLOCH, D.DANTALION, D.GRAND_SABBAT, D.HELLGATE]) expect(archetypeOf(COLLECTION.find((y) => y.id === x.id)!)?.label, x.name).toBe("Démons");
  });
  it("Moloch attacks again on every sacrifice, with no gain", () => {
    const s = game();
    const m = summonUnit(s, 0, D.MOLOCH, 3)!;
    m.deployedOn = -5;
    const foe = summonUnit(s, 1, plain("e", 1, 500), 3)!;
    s.players[0].hand = [plain("sac", 1, 1)];
    offer(s, 0);
    expect(foe.hp).toBe(455);
    expect(m.attack).toBe(45);
  });
  it("Dantalion (from the deck): each spell you cast makes the opponent discard", () => {
    const s = game([D.DANTALION, ...filler]);
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1)];
    s.players[0].hand = [D.GRAND_SABBAT];
    playCard(s, 0, 0);
    expect(s.players[1].hand).toHaveLength(1);
  });
  it("Grand Sabbat raises 3 demons and gives every demon +5/+5", () => {
    const s = game();
    const d = summonUnit(s, 0, demonCard("d", 5, 5), 3)!;
    s.players[0].graveyard = [demonCard("a", 1, 1), demonCard("b", 1, 1), demonCard("c", 1, 1), demonCard("e", 1, 1)];
    s.players[0].hand = [D.GRAND_SABBAT];
    playCard(s, 0, 0);
    expect(s.players[0].board.filter((u) => u && ["a", "b", "c", "e"].includes(u.def.id))).toHaveLength(3);
    expect(d.attack).toBe(10);
    expect(s.players[0].board.find((u) => u && ["a", "b", "c", "e"].includes(u.def.id))!.attack).toBe(6);
  });
  it("Porte des Enfers: 2 hasty Imps and a discard each turn, 10 damage when a demon dies (once per turn)", () => {
    const s = game();
    s.players[0].buildings[0] = { uid: 95, def: D.HELLGATE, hp: 40, maxHp: 40 };
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1), plain("c", 1, 1)];
    round(s);
    const imps = s.players[0].board.filter((u) => u?.def.id === "dm-imp");
    expect(imps).toHaveLength(2);
    expect(imps.every((u) => !isDeploying(s.players[0], u!))).toBe(true);
    const king = s.players[1].kingHp;
    hurtUnit(s, 0, imps[0]!, 99, null, 1);
    hurtUnit(s, 0, imps[1]!, 99, null, 1);
    expect(s.players[1].kingHp).toBe(king - 10);
  });
});

describe("demon batch: more S", () => {
  it("all four are S demons", () => {
    for (const x of [D.BANKRUPTCY, D.MEPHISTO, D.BEHEMOTH, D.PRINCE_PACT]) {
      expect(tierOf(x), x.name).toBe("S");
      expect(archetypeOf(COLLECTION.find((y) => y.id === x.id)!)?.label, x.name).toBe("Démons");
    }
    expect(D.BANKRUPTCY.cost).toBe(3);
  });
  it("Banqueroute: the opponent discards the whole hand and draws as many cards, each discard counting", () => {
    const s = game();
    const c = summonUnit(s, 0, D.ARCHIVE_CERBERUS, 3)!;
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1), plain("c", 1, 1)];
    s.players[1].deck = Array.from({ length: 10 }, (_, i) => plain(`n${i}`, 1, 1));
    s.players[0].hand = [D.BANKRUPTCY];
    playCard(s, 0, 0);
    expect(s.players[1].hand).toHaveLength(3);
    expect(s.players[1].hand.every((x) => x.id.startsWith("n"))).toBe(true);
    expect(s.players[1].graveyard.filter((x) => ["a", "b", "c"].includes(x.id))).toHaveLength(3);
    expect(c.attack).toBe(45); // three discards, +5 each
  });
  it("Méphisto only draws 2 on a sacrifice", () => {
    const s = game();
    summonUnit(s, 0, D.MEPHISTO, 3);
    s.players[0].hand = [plain("sac", 1, 1)];
    s.players[0].deck = [plain("x", 1, 1), plain("y", 1, 1), plain("z", 1, 1)];
    s.players[1].hand = [plain("a", 1, 1)];
    offer(s, 0);
    expect(s.players[0].hand).toHaveLength(2);
    expect(s.players[1].hand).toHaveLength(1);
  });
  it("Béhémoth: 30 to every enemy and 2 demons raised when he dies", () => {
    const s = game();
    const b = summonUnit(s, 0, D.BEHEMOTH, 3)!;
    const e = summonUnit(s, 1, plain("e", 1, 100), 3)!;
    s.players[0].graveyard = [demonCard("a", 1, 1), demonCard("b", 1, 1), demonCard("c", 1, 1)];
    hurtUnit(s, 0, b, 999, null, 1);
    expect(e.hp).toBe(70);
    expect(s.players[0].board.filter((u) => u && ["a", "b", "c"].includes(u.def.id))).toHaveLength(2);
  });
  it("Pacte du Prince puts 4 demons from the deck on the board for free", () => {
    const deck = [...Array.from({ length: 6 }, (_, i) => demonCard(`d${i}`, 1, 1)), ...filler];
    const s = game(deck);
    s.players[0].deck = [...deck];
    s.players[0].hand = [D.PRINCE_PACT];
    playCard(s, 0, 0);
    expect(s.players[0].board.filter((u) => u?.def.id.startsWith("d"))).toHaveLength(4);
  });
});

describe("demon batch: rerolls", () => {
  const fill = (s: GameState) => {
    s.players[1].hand = Array.from({ length: 4 }, (_, i) => plain(`h${i}`, 1, 1));
    s.players[1].deck = Array.from({ length: 20 }, (_, i) => plain(`n${i}`, 1, 1));
    s.players[1].graveyard = [];
  };
  it("tiers", () => {
    expect([D.BROKEN_HOURGLASS, D.FORGETTING_MERCHANT, D.BELL_OF_REGRET, D.NIGHTMARE_MERCHANT].map((c) => tierOf(c))).toEqual(["C", "C", "C", "B"]);
  });
  it("Sablier brisé and Marchande d'oubli: discard 2, draw 2, same hand size", () => {
    const s = game();
    fill(s);
    s.players[0].hand = [D.BROKEN_HOURGLASS];
    playCard(s, 0, 0);
    expect(s.players[1].hand).toHaveLength(4);
    expect(s.players[1].graveyard).toHaveLength(2);
    expect(s.players[1].deck).toHaveLength(18);
    summonUnit(s, 0, D.FORGETTING_MERCHANT, 3);
    expect(s.players[1].graveyard).toHaveLength(4);
    expect(s.players[1].deck).toHaveLength(16);
  });
  it("Cloche des regrets rerolls 2 on placement and at each of your turns; the Marchand rerolls 1 per turn only", () => {
    const s = game();
    fill(s);
    s.players[0].hand = [D.BELL_OF_REGRET];
    playCard(s, 0, 0, undefined, undefined);
    expect(s.players[1].graveyard).toHaveLength(2);
    round(s);
    expect(s.players[1].graveyard).toHaveLength(4);
    const t = game();
    fill(t);
    summonUnit(t, 0, D.NIGHTMARE_MERCHANT, 3);
    expect(t.players[1].graveyard).toHaveLength(0);
    round(t);
    expect(t.players[1].graveyard).toHaveLength(1);
  });
});

describe("demon batch: Sylfur ascendant", () => {
  const martyr = (): CardDef => ({ ...demonCard("martyr", 1, 5), effects: [{ on: "death", do: [{ kind: "damage", to: "enemyKing", amount: 15 }] }] });
  const kill = (s: GameState, side: 0 | 1, u: NonNullable<ReturnType<typeof summonUnit>>) => hurtUnit(s, side, u, 99, null, side === 0 ? 1 : 0);

  it("is a tier A demon, 6 energy 30/60, in the Demons archetype", () => {
    const c = COLLECTION.find((x) => x.id === D.SYLFUR_ASCENDANT.id)!;
    expect(archetypeOf(c)?.label).toBe("Démons");
    expect([c.cost, c.attack, c.hp, tierOf(c)]).toEqual([6, 30, 60, "A"]);
  });
  it("without it, an enemy death effect fires", () => {
    const s = game();
    const m = summonUnit(s, 1, martyr(), 3)!;
    const before = s.players[0].kingHp;
    kill(s, 1, m);
    expect(s.players[0].kingHp).toBe(before - 15);
  });
  it("while it stands, enemy creatures are plain: no death effect, no keywords; its owner's cards keep their text", () => {
    const s = game();
    summonUnit(s, 0, D.SYLFUR_ASCENDANT, 3);
    const fast: CardDef = { ...demonCard("fast", 10, 10), keywords: { haste: true, lifesteal: true, multihit: 3, revive: 2 } };
    const f = summonUnit(s, 1, fast, 1)!;
    const m = summonUnit(s, 1, martyr(), 3)!;
    expect(kw(f)).toEqual({});
    const mine = summonUnit(s, 0, { ...demonCard("mine", 10, 10), keywords: { haste: true } }, 5)!;
    expect(kw(mine).haste).toBe(true);
    const before = s.players[0].kingHp;
    kill(s, 1, m);
    expect(s.players[0].kingHp).toBe(before);
    kill(s, 1, f);
    expect(s.players[1].board.includes(f)).toBe(false); // no revive either
    const mart = summonUnit(s, 0, martyr(), 2)!;
    const enemyBefore = s.players[1].kingHp;
    kill(s, 0, mart);
    expect(s.players[1].kingHp).toBe(enemyBefore - 15);
  });
  it("enemy auras and turn effects are silenced too, and the text comes back when it dies", () => {
    const s = game();
    const syl = summonUnit(s, 0, D.SYLFUR_ASCENDANT, 3)!;
    const boss: CardDef = { ...demonCard("boss", 10, 10), effects: [{ on: "passive", do: [{ kind: "aura", to: "self", attack: 40 }] }] };
    const b = summonUnit(s, 1, boss, 3)!;
    expect(b.attack).toBe(10);
    s.players[0].hand = [{ id: "furn", name: "f", cost: 0, attack: 0, hp: 0, personality: "none", kind: "spell", spell: { do: [{ kind: "triggerDeath", to: "enemies" }] } }];
    summonUnit(s, 1, martyr(), 4);
    const before = s.players[0].kingHp;
    playCard(s, 0, 0);
    expect(s.players[0].kingHp).toBe(before);
    kill(s, 0, syl);
    expect(b.attack).toBe(50);
  });
  it("two Sylfur ascendant cancel each other out", () => {
    const s = game();
    summonUnit(s, 0, D.SYLFUR_ASCENDANT, 3);
    summonUnit(s, 1, D.SYLFUR_ASCENDANT, 3);
    const m = summonUnit(s, 1, martyr(), 4)!;
    const before = s.players[0].kingHp;
    kill(s, 1, m);
    expect(s.players[0].kingHp).toBe(before - 15);
  });
});
