import { describe, expect, it } from "vitest";
import { ASHIGARU, ASHIGARU_ARCHER, GINCHIYO, HIDEYOSHI, MASAKO, NOBUNAGA, TOMOE } from "../data/samurai";
import { DM_CAT, DM_DEVOURER, DM_IMP, DM_KEEPER, DM_MIKA, NOB, SK_ARMY, SK_GUARDIAN, SK_MAGE, SK_WARRIOR, SYLFUR, BONE_TOWER, BONE_TOWER_SK, XOL_TOL_OK, XIMO, SKELETON_SPELLS, DEMON_SPELLS } from "../data/archetypes";
import { actionPhase, beginTurn, hurtUnit, kw, newGame, playCard, summonUnit } from "./engine";
import type { CardDef, Effect, GameState, Unit } from "./types";

// Sylfur's Concoction: damage dealt to the killer and (separately) to a random enemy.
const CONCOCTION_DAMAGE = 7;

const filler: CardDef[] = Array.from({ length: 30 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, cost: 1, attack: 1, hp: 1, personality: "none" as const }));
const plain = (id: string, attack: number, hp: number, effects: Effect[] = []): CardDef => ({ id, name: id, cost: 1, attack, hp, personality: "brave", effects });

function game(deck0: CardDef[] = filler): GameState {
  const s = newGame([deck0, filler], 5);
  beginTurn(s);
  s.players[0].energy = 10;
  return s;
}
const board = (s: GameState, side: 0 | 1) => s.players[side].board.filter((u): u is Unit => !!u);

describe("revive (Sylfur's cat)", () => {
  it("comes back in combat and through its own side's effects, but not through enemy effects", () => {
    const s = game();
    const cat = summonUnit(s, 0, DM_CAT, 3)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 100), 3)!;
    hurtUnit(s, 0, cat, 99, foe); // combat
    expect(s.players[0].board[3]).toBe(cat);
    expect(cat.hp).toBe(10);
    expect(cat.revives).toBe(7);
    hurtUnit(s, 0, cat, 99, null, 1); // killed by an enemy effect (a spell): gone for good
    expect(s.players[0].board[3]).toBeNull();
    expect(s.players[0].graveyard.map((c) => c.id)).toEqual(["dm-cat"]);
    const cat2 = summonUnit(s, 0, DM_CAT, 3)!;
    hurtUnit(s, 0, cat2, 99, null, 0); // sacrificed by its own side: it comes back
    expect(s.players[0].board[3]).toBe(cat2);
    expect(cat2.revives).toBe(7);
  });
});

describe("Sylfur's unstable concoction", () => {
  it("hurts a random enemy on death and the card that killed it", () => {
    const s = game([SYLFUR, DM_IMP, ...filler]);
    const imp = summonUnit(s, 0, DM_IMP, 3)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 20), 3)!;
    hurtUnit(s, 0, imp, 99, foe);
    expect(foe.hp).toBeLessThanOrEqual(20 - CONCOCTION_DAMAGE); // lost it for killing the card (and maybe again as the random target)
    expect(foe.hp + (250 - s.players[1].kingHp)).toBe(20 - 2 * CONCOCTION_DAMAGE); // with this seed the random hit also landed on the foe
  });
  it("does not apply to cards outside the Demon type", () => {
    const s = game([SYLFUR, ...filler]);
    const f = summonUnit(s, 0, filler[0], 3)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 20), 3)!;
    hurtUnit(s, 0, f, 99, foe);
    expect(foe.hp).toBe(20);
  });
});

describe("echo and triggered deaths", () => {
  const bomb = plain("bomb", 1, 5, [{ on: "death", do: [{ kind: "damage", to: "enemyKing", amount: 7 }] }]);
  it("the Graveyard Keeper doubles the death effects of its own cards only", () => {
    const s = game();
    summonUnit(s, 0, DM_KEEPER, 1);
    const mine = summonUnit(s, 0, bomb, 3)!;
    hurtUnit(s, 0, mine, 99, null);
    expect(s.players[1].kingHp).toBe(250 - 14);
    const theirs = summonUnit(s, 1, bomb, 3)!;
    hurtUnit(s, 1, theirs, 99, null);
    expect(s.players[0].kingHp).toBe(250 - 7);
  });
  it("Pita fires the death effects of its neighbours when placed", () => {
    const s = game();
    const mine = summonUnit(s, 0, bomb, 2)!;
    summonUnit(s, 0, { ...bomb, id: "pita", effects: [{ on: "play", do: [{ kind: "triggerDeath", to: "adjacent" }] }] }, 3);
    expect(s.players[1].kingHp).toBe(250 - 7);
    expect(s.players[0].board[2]).toBe(mine); // still alive
  });
  it("Mika kills a card in combat: its death effect fires without dying", () => {
    const s = game();
    const mika = summonUnit(s, 0, DM_MIKA, 3)!;
    mika.deployedOn = 0;
    const foe = summonUnit(s, 1, plain("weak", 1, 5), 3)!;
    summonUnit(s, 1, plain("other", 1, 5), 2);
    actionPhase(s);
    expect(s.players[1].board[3]).toBeNull();
    expect(foe.hp).toBeLessThanOrEqual(0);
    expect(s.players[0].board[3]).toBe(mika);
    expect(s.players[1].board[2]).toBeNull(); // the 10 damage to every enemy killed it too
  });
});

describe("kill trigger and finisher personality", () => {
  it("NOB goes for the card it can finish and heals when it kills", () => {
    const s = game();
    const nob = summonUnit(s, 0, NOB, 3)!;
    nob.deployedOn = 0;
    nob.hp = 10;
    summonUnit(s, 1, plain("tank", 1, 500), 3);
    summonUnit(s, 1, plain("weak", 1, 20), 2);
    actionPhase(s);
    expect(s.players[1].board[2]).toBeNull();
    expect(nob.hp).toBe(35);
  });
});

describe("devour", () => {
  it("absorbs the stats of both neighbours and destroys them", () => {
    const s = game();
    summonUnit(s, 0, plain("a", 10, 10), 2);
    summonUnit(s, 0, plain("b", 20, 30), 4);
    const d = summonUnit(s, 0, DM_DEVOURER, 3)!;
    expect(d.attack).toBe(15 + 30);
    expect(d.hp).toBe(15 + 40);
    expect(s.players[0].board[2]).toBeNull();
    expect(s.players[0].board[4]).toBeNull();
  });
});

describe("skeleton archetype", () => {
  it("Xol Tol Ok summons a Mage, then a Guardian, then a Mage again", () => {
    const s = game();
    summonUnit(s, 0, XOL_TOL_OK, 3);
    const made: string[] = [];
    for (let i = 0; i < 3; i++) {
      const before = board(s, 0).map((u) => u.uid);
      beginTurn(s);
      made.push(...board(s, 0).filter((u) => !before.includes(u.uid)).map((u) => u.def.id));
    }
    expect(made).toEqual(["sk-mage", "sk-guardian", "sk-mage"]);
  });
  it("with 4 skeletons the Mage's spell effect happens twice", () => {
    const s = game();
    summonUnit(s, 0, XOL_TOL_OK, 0);
    summonUnit(s, 0, SK_MAGE, 1);
    for (const slot of [2, 3]) summonUnit(s, 0, SK_GUARDIAN, slot);
    s.players[0].hand = [SKELETON_SPELLS[0]]; // Faux nécrotique: 12 to the chosen target
    const foe = summonUnit(s, 1, plain("foe", 1, 500), 3)!;
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    // 3 skeletons: no echo yet -> mage pings once (10 to a random enemy, only one enemy card or the king)
    const dealt = 500 - foe.hp + (250 - s.players[1].kingHp);
    expect(dealt).toBe(12 + 10);
    summonUnit(s, 0, SK_GUARDIAN, 4); // 4th skeleton
    s.players[0].hand = [SKELETON_SPELLS[0]];
    const before = 500 - foe.hp + (250 - s.players[1].kingHp);
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(500 - foe.hp + (250 - s.players[1].kingHp) - before).toBe(12 + 20);
  });
  it("Swot Lok Do gives every skeleton +10 attack and +5 HP", () => {
    const s = game();
    const g = summonUnit(s, 0, SK_GUARDIAN, 3)!;
    summonUnit(s, 0, { ...SK_GUARDIAN, id: "swot", rank: "colonel", effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "skeleton" }, attack: 10, hp: 5 }] }] }, 2);
    actionPhase(s);
    expect(g.attack).toBe(SK_GUARDIAN.attack + 10);
    expect(g.hp).toBe(SK_GUARDIAN.hp + 5);
  });
  it("the Army absorbs a skeleton summoned when there is no room", () => {
    const s = game();
    const army = summonUnit(s, 0, SK_ARMY, 0)!;
    for (let slot = 1; slot < 7; slot++) summonUnit(s, 0, plain(`x${slot}`, 1, 1), slot);
    const r = summonUnit(s, 0, SK_WARRIOR);
    expect(r).toBe(army);
    expect(army.attack).toBe(SK_ARMY.attack + SK_WARRIOR.attack);
    expect(army.hp).toBe(SK_ARMY.hp + SK_WARRIOR.hp);
    expect(summonUnit(s, 0, { ...SK_WARRIOR, rank: "lieutenant" })).toBeNull(); // ranked cards are never absorbed
  });
  it("Ximo's Reliquary brings him back with half his HP after 2 of its owner's turns", () => {
    const s = game();
    const x = summonUnit(s, 0, XIMO, 3)!;
    const foe = summonUnit(s, 1, plain("foe", 1, 100), 0)!;
    hurtUnit(s, 0, x, 999, foe);
    expect(board(s, 0).map((u) => u.def.id)).toEqual(["sk-reliquary"]);
    beginTurn(s);
    expect(board(s, 0).map((u) => u.def.id)).toEqual(["sk-reliquary"]);
    beginTurn(s);
    const back = board(s, 0);
    expect(back.map((u) => u.def.id)).toEqual(["sk-ximo"]);
    expect(back[0].hp).toBe(20);
  });
  it("the skeleton tower fills an empty slot, then makes its skeleton grow; the bone tower gives Bone Fetch", () => {
    const s = game();
    s.players[0].buildings[2] = { uid: 900, def: BONE_TOWER_SK, hp: 5, maxHp: 5 };
    s.players[0].buildings[4] = { uid: 901, def: BONE_TOWER, hp: 10, maxHp: 10 };
    const hand = s.players[0].hand.length;
    beginTurn(s);
    const w = s.players[0].board[2]!;
    expect(w.def.id).toBe("sk-warrior");
    expect(w.attack).toBe(SK_WARRIOR.attack);
    expect(s.players[0].hand.some((c) => c.id === "sk-bone-fetch")).toBe(true);
    expect(s.players[0].hand.length).toBeGreaterThan(hand);
    beginTurn(s);
    expect(w.attack).toBe(SK_WARRIOR.attack + 5);
    expect(w.hp).toBe(SK_WARRIOR.hp + 10);
  });
  it("Sacrifice d'os needs a skeleton (either side) and draws 3", () => {
    const s = game();
    const sac = SKELETON_SPELLS.find((c) => c.id === "sk-sacrifice")!;
    summonUnit(s, 0, plain("human", 1, 1), 1);
    summonUnit(s, 1, SK_GUARDIAN, 3);
    s.players[0].hand = [sac];
    expect(() => playCard(s, 0, 0, { kind: "unit", side: 0, slot: 1 })).toThrow("Invalid target");
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(s.players[1].board[3]).toBeNull();
    expect(s.players[0].hand).toHaveLength(3);
  });
});

describe("demon spells", () => {
  it("Fournaise fires the death effects of all your cards", () => {
    const s = game();
    const bomb = plain("bomb", 1, 5, [{ on: "death", do: [{ kind: "damage", to: "enemyKing", amount: 7 }] }]);
    summonUnit(s, 0, bomb, 1);
    summonUnit(s, 0, bomb, 2);
    s.players[0].hand = [DEMON_SPELLS.find((c) => c.id === "dm-furnace-spell")!];
    playCard(s, 0, 0);
    expect(s.players[1].kingHp).toBe(250 - 14);
  });
  it("Condamnation can destroy any unit, the enemy's included", () => {
    const s = game();
    summonUnit(s, 1, plain("foe", 1, 100), 3);
    s.players[0].hand = [DEMON_SPELLS.find((c) => c.id === "dm-condemn")!];
    playCard(s, 0, 0, { kind: "unit", side: 1, slot: 3 });
    expect(s.players[1].board[3]).toBeNull();
  });
});

describe("samurai archetype", () => {
  it("Nobunaga gives Haste to samurai that have Bushido, including the ones Masako grants it to", () => {
    const s = game([NOBUNAGA, ...filler]);
    s.players[0].turnsPlayed = 1;
    summonUnit(s, 0, NOBUNAGA, 0);
    const withBushido = summonUnit(s, 0, ASHIGARU, 2)!;
    const without = summonUnit(s, 0, ASHIGARU_ARCHER, 4)!;
    summonUnit(s, 0, MASAKO, 3);
    withBushido.deployedOn = 1;
    without.deployedOn = 1;
    actionPhase(s);
    expect(kw(withBushido).haste).toBe(true);
    expect(kw(without).bushido).toBe(true); // next to Masako
    expect(kw(without).haste).toBe(true); // and so it gets Haste too
    const far = summonUnit(s, 0, ASHIGARU_ARCHER, 6)!;
    actionPhase(s);
    expect(kw(far).haste).toBeFalsy();
  });
  it("Tomoe heals a samurai that kills a card in combat", () => {
    const s = game([TOMOE, ...filler]);
    summonUnit(s, 0, TOMOE, 0);
    const a = summonUnit(s, 0, ASHIGARU, 3)!;
    a.deployedOn = 0;
    a.hp = 3;
    summonUnit(s, 1, plain("weak", 1, 5), 3);
    actionPhase(s);
    // heals 10, capped at its max HP
    expect(a.hp).toBe(a.maxHp);
  });
  it("Hideyoshi draws a card each time a samurai is placed, without limit", () => {
    const s = game([HIDEYOSHI, ...filler]);
    summonUnit(s, 0, HIDEYOSHI, 0);
    const before = s.players[0].hand.length;
    summonUnit(s, 0, ASHIGARU, 1);
    summonUnit(s, 0, ASHIGARU, 2);
    summonUnit(s, 0, plain("not-a-samurai", 1, 1), 3);
    expect(s.players[0].hand.length).toBe(before + 2);
  });
  it("Ginchiyo is stronger while no ally stands next to her", () => {
    const s = game();
    const g = summonUnit(s, 0, GINCHIYO, 3)!;
    actionPhase(s);
    expect(g.attack).toBe(55);
    summonUnit(s, 0, ASHIGARU, 4);
    actionPhase(s);
    expect(g.attack).toBe(35);
  });
});
