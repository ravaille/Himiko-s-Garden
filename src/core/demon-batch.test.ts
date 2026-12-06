import { describe, expect, it } from "vitest";
import * as D from "../data/demons";
import { COLLECTION } from "../data/collection";
import { archetypeOf } from "../data/sets";
import { beginTurn, endTurn, hurtKing, hurtUnit, newGame, playCard, summonUnit } from "./engine";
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
  it("7 Generals in the collection, demons, tiers A and S", () => {
    expect(D.DEMON_EXTRA_CARDS).toHaveLength(7);
    for (const x of D.DEMON_EXTRA_CARDS) {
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
  it("Kikth: from the deck, the opponent discards a card each of your turns; on the board each discard costs the king 8", () => {
    const s = game([D.KIKTH, ...filler]);
    s.players[1].graveyard = [];
    s.players[1].hand = [plain("a", 1, 1), plain("b", 1, 1), plain("c", 1, 1)];
    endTurn(s);
    beginTurn(s); // side 1 draws one card on its own turn
    const handAfterOwnTurn = s.players[1].hand.length;
    endTurn(s);
    beginTurn(s); // start of side 0's turn: the opponent discards 1
    expect(s.players[1].hand.length).toBe(handAfterOwnTurn - 1);
    expect(s.players[1].graveyard).toHaveLength(1);
    // On the board, each discard also costs the enemy king 8.
    const t = game();
    summonUnit(t, 0, D.KIKTH, 3);
    t.players[1].hand = [plain("x", 1, 1)];
    const king = t.players[1].kingHp;
    const disc: CardDef = { ...plain("dc", 0, 0), kind: "spell", spell: { do: [{ kind: "discard", count: 2 }] } };
    t.players[0].hand = [disc];
    playCard(t, 0, 0);
    expect(t.players[1].hand).toHaveLength(0);
    expect(t.players[1].kingHp).toBe(king - 8); // one card to discard, one hit
  });
});
