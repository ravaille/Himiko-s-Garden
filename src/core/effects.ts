import { BOARD_SIZE, SUMMON_ORDER, attackAgain, canTarget, duelToDeath, drawCard, healUnit, hurtBuilding, hurtKing, hurtUnit, kw, placeUnit, playFree, playFromDeck, summonUnit } from "./engine";
import { emit, onEvent, onSettled } from "./events";
import { nextRandom } from "./rng";
import { tierOf } from "./tiers";
import type {
  Action,
  Amount,
  Building,
  CardDef,
  CardFilter,
  Choice,
  Condition,
  Effect,
  GameEvent,
  Keywords,
  GameState,
  Measure,
  Selector,
  Trigger,
  Unit,
} from "./types";

/**
 * Card effects (docs/design/gameplay/08-effects-format.md): trigger -> (conditions) -> action(s), resolved synchronously
 * on the event bus. Resolution order when several cards react to the same event: the active player's cards left
 * to right (a card, then the building on its slot), then the opponent's. Effects of cards and buildings cannot
 * target ghostly enemy cards; spells can.
 *
 * Passive effects (`on: "passive"`) are not triggered: auras are recomputed after every resolved event chain.
 */

/** Where an action comes from: a card or a building on the board, or a spell. */
interface Ctx {
  side: 0 | 1;
  /** The card the effect belongs to (a card on the board, a building, a card in the deck list, or the spell). */
  def: CardDef;
  /** True for effects working from the deck list rather than from the board. */
  deck: boolean;
  slot: number;
  unit: Unit | null;
  building: Building | null;
  spell: boolean;
  /** The target the player picked when casting a spell. */
  chosen: Choice | null;
  /** Second target of a duel spell. */
  chosen2?: Choice | null;
}

type Ref =
  | { kind: "unit"; side: 0 | 1; unit: Unit }
  | { kind: "building"; side: 0 | 1; slot: number; building: Building }
  | { kind: "king"; side: 0 | 1 };

function matches(state: GameState, e: Effect, c: Ctx, ev: GameEvent): boolean {
  const uid = c.unit?.uid ?? c.building?.uid;
  switch (e.on) {
    case "passive":
      return false;
    case "allyHealed":
      return ev.type === "healed" && ev.side === c.side;
    case "drawFailed":
      return ev.type === "draw" && ev.failed && ev.side === c.side;
    case "allyDamaged":
      return ev.type === "damaged" && ev.side === c.side;
    case "play":
      return (ev.type === "played" || ev.type === "buildingPlaced") && ev.uid === uid;
    case "turnStart":
      return ev.type === "turnStart" && ev.side === c.side;
    case "turnEnd":
      return ev.type === "turnEnd" && ev.side === c.side;
    case "attack":
      return ev.type === "attack" && ev.uid === uid;
    case "damaged":
      return ev.type === "damaged" && ev.uid === uid;
    case "hit":
      return ev.type === "damaged" && ev.sourceUid === uid && uid !== undefined;
    case "death":
      return (ev.type === "died" || ev.type === "buildingDestroyed") && ev.uid === uid;
    case "kill":
      return ev.type === "died" && ev.killerUid === uid && ev.side !== c.side;
    case "allyKill":
      return ev.type === "died" && ev.killerUid != null && ev.side !== c.side && !!state.players[c.side].board.some((u) => u?.uid === ev.killerUid);
    case "allyPlay":
      return ev.type === "played" && ev.side === c.side && ev.uid !== uid;
    case "enemyPlayFacing":
      return ev.type === "played" && ev.side !== c.side && (!!c.unit || !!c.building) && ev.slot === c.slot;
    case "attacked":
      return ev.type === "attack" && ev.side !== c.side && !!c.unit && !ev.building && ev.target === c.slot;
    case "allyDeath":
      return ev.type === "died" && ev.side === c.side && ev.uid !== uid;
    case "enemyDeath":
      return ev.type === "died" && ev.side !== c.side;
    case "kingHit":
      return ev.type === "kingHit" && ev.side === c.side;
    case "enemyDiscard":
      return ev.type === "discarded" && ev.side !== c.side;
    case "draw":
      return ev.type === "draw" && !ev.failed && ev.side === c.side;
    case "sacrifice":
      return ev.type === "sacrificed" && ev.side === c.side;
    case "spell":
      return ev.type === "spell" && ev.side === c.side && (!e.spellId || ev.card.id === e.spellId);
    case "anySpell":
      return ev.type === "spell" && (!e.spellId || ev.card.id === e.spellId);
    case "slotAttacked":
      return !!c.building && ev.type === "attack" && ev.side !== c.side && ev.target === c.slot;
  }
}

let evolvePool: CardDef[] = [];
/** The cards "evolve" may produce (set once by the data layer, so the engine stays free of card data). */
export const setEvolvePool = (cards: CardDef[]): void => {
  evolvePool = cards;
};
const units = (state: GameState, side: 0 | 1): Unit[] => state.players[side].board.filter((u): u is Unit => u !== null);
const buildings = (state: GameState, side: 0 | 1): Ref[] =>
  state.players[side].buildings.flatMap((b, slot) => (b ? [{ kind: "building" as const, side, slot, building: b }] : []));

/** Types a card has right now: its own plus the ones granted by passive effects. */
export const effectiveTypes = (u: Unit): string[] => [...(u.def.types ?? []), ...(u.auraTypes ?? [])];

/** The cost a card counts as (see CardDef.costAs). */
const costOf = (d: CardDef): number => d.costAs ?? d.cost;

function matchesFilter(def: CardDef, types: string[], f?: CardFilter): boolean {
  if (!f) return true;
  if (f.race && def.race !== f.race) return false;
  if (f.type && !types.includes(f.type)) return false;
  if (f.types && !f.types.some((t) => types.includes(t))) return false;
  if (f.rank && def.rank !== f.rank) return false;
  if (f.personality && def.personality !== f.personality) return false;
  if (f.minCost !== undefined && costOf(def) < f.minCost) return false;
  if (f.maxCost !== undefined && costOf(def) > f.maxCost) return false;
  return true;
}

const unitMatches = (u: Unit, f?: CardFilter) => matchesFilter(u.def, effectiveTypes(u), f) && (!f?.fullHp || u.hp >= u.maxHp);
const cardMatches = (d: CardDef, f?: CardFilter) => matchesFilter(d, d.types ?? [], f);

/** Does a card in hand / deck / graveyard match a filter? (printed types only) */
export const cardMatchesFilter = cardMatches;

/** How many of `m` there are, from the point of view of the card carrying the effect. */
function measure(state: GameState, c: Ctx, m: Measure): number {
  const foe = c.side === 0 ? 1 : 0;
  const me = state.players[c.side];
  const op = state.players[foe];
  const pct = (hp: number) => Math.round((100 * hp) / state.startKingHp);
  switch (m.of) {
    case "allyUnits":
      return units(state, c.side).filter((u) => !(m.others && u === c.unit) && unitMatches(u, m.filter)).length;
    case "enemyUnits":
      return units(state, foe).filter((u) => unitMatches(u, m.filter)).length;
    case "allyBuildings":
      return me.buildings.filter((b) => b && !(m.others && b === c.building) && cardMatches(b.def, m.filter)).length;
    case "enemyBuildings":
      return op.buildings.filter((b) => b && cardMatches(b.def, m.filter)).length;
    case "ownGraveyard":
      return me.graveyard.filter((d) => cardMatches(d, m.filter)).length;
    case "enemyGraveyard":
      return op.graveyard.filter((d) => cardMatches(d, m.filter)).length;
    case "ownHand":
      return me.hand.filter((d) => cardMatches(d, m.filter)).length;
    case "ownSacrifices":
      return me.sacrifices;
    case "enemyHand":
      return op.hand.filter((d) => cardMatches(d, m.filter)).length;
    case "ownDeck":
      return me.deck.filter((d) => cardMatches(d, m.filter)).length;
    case "selfEquipment":
      return c.unit?.equipped ?? 0;
    case "facingUnit":
      return c.slot >= 0 && state.players[c.side === 0 ? 1 : 0].board[c.slot] ? 1 : 0;
    case "adjacentUnits":
      return c.slot < 0 ? 0 : [c.slot - 1, c.slot + 1].filter((s) => me.board[s]).length;
    case "slotUnit": {
      const u = c.slot >= 0 ? me.board[c.slot] : null;
      return u && unitMatches(u, m.filter) ? 1 : 0;
    }
    case "slotFree":
      return c.slot >= 0 && !me.board[c.slot] ? 1 : 0;
    case "ownFreeSlots":
      return me.board.filter((u) => !u).length;
    case "chosenIsolated": {
      const ch = c.chosen;
      if (!ch || ch.kind !== "unit") return 0;
      const row = state.players[ch.side].board;
      return [ch.slot - 1, ch.slot + 1].some((s) => row[s]) ? 0 : 1;
    }
    case "ownKingHp":
      return me.kingHp;
    case "enemyKingHp":
      return op.kingHp;
    case "ownKingPct":
      return pct(me.kingHp);
    case "enemyKingPct":
      return pct(op.kingHp);
  }
}

function amount(state: GameState, c: Ctx, a: Amount | undefined, ev: GameEvent | null): number {
  if (a === undefined) return 0;
  if (typeof a === "number") return a;
  if ("pct" in a) {
    if (a.of === "chosenAttack") {
      const ch = c.chosen;
      const u = ch && ch.kind === "unit" ? state.players[ch.side].board[ch.slot] : null;
      return u ? Math.floor((u.attack * a.pct) / 100) : 0;
    }
    return ev?.type === "damaged" ? Math.floor((ev.amount * a.pct) / 100) : 0;
  }
  return (a.base ?? 0) + a.per * measure(state, c, a.of);
}

function holds(state: GameState, c: Ctx, conditions: Condition[] | undefined): boolean {
  return (conditions ?? []).every((k) => {
    const n = measure(state, c, k.of);
    switch (k.op) {
      case "<":
        return n < k.value;
      case "<=":
        return n <= k.value;
      case ">":
        return n > k.value;
      case ">=":
        return n >= k.value;
      case "==":
        return n === k.value;
    }
  });
}

function findByUid(state: GameState, uid: number): Ref | null {
  for (const side of [0, 1] as const) {
    const unit = units(state, side).find((u) => u.uid === uid);
    if (unit) return { kind: "unit", side, unit };
  }
  return null;
}

/** `withBuildings`: "all enemies" selectors also reach buildings when damaging or destroying (area spells hit them). */
function resolve(state: GameState, c: Ctx, sel: Selector, ev: GameEvent | null, withBuildings = false, where?: CardFilter): Ref[] {
  const foe = c.side === 0 ? 1 : 0;
  const mine = state.players[c.side];
  // Ghostly enemies are out of reach of card and building effects, but not of spells.
  const reach = (u: Unit) => c.spell || (c.unit ? canTarget(c.unit, u) : !kw(u).ghostly);
  const targetable = () => units(state, foe).filter(reach);
  const asRefs = (side: 0 | 1, list: Unit[]): Ref[] => list.map((unit) => ({ kind: "unit", side, unit }));
  switch (sel) {
    case "self":
      if (c.unit) return [{ kind: "unit", side: c.side, unit: c.unit }];
      return c.building ? [{ kind: "building", side: c.side, slot: c.slot, building: c.building }] : [];
    case "ownBuildings":
      return mine.buildings.flatMap((b, slot) => (b ? [{ kind: "building" as const, side: c.side, slot, building: b }] : []));
    case "slotUnit": {
      const u = c.unit ?? (c.slot >= 0 ? mine.board[c.slot] : null);
      return u ? asRefs(c.side, [u]) : [];
    }
    case "chosen": {
      const ch = c.chosen;
      if (!ch) return [];
      if (ch.kind === "king") return [{ kind: "king", side: ch.side }];
      if (ch.kind === "building") {
        const b = state.players[ch.side].buildings[ch.slot];
        return b ? [{ kind: "building", side: ch.side, slot: ch.slot, building: b }] : [];
      }
      const u = state.players[ch.side].board[ch.slot];
      return u ? [{ kind: "unit", side: ch.side, unit: u }] : [];
    }
    case "weakestAlly": {
      const weakest = units(state, c.side).filter((u) => u !== c.unit).sort((a, b) => a.attack + a.hp - (b.attack + b.hp))[0];
      return weakest ? asRefs(c.side, [weakest]) : [];
    }
    case "fullHpAlly": {
      const full = units(state, c.side).filter((u) => u !== c.unit && u.hp >= u.maxHp && unitMatches(u, where)).sort((a, b) => a.attack + a.hp - (b.attack + b.hp))[0];
      return full ? asRefs(c.side, [full]) : [];
    }
    case "mostWoundedAlly": {
      const hurt = units(state, c.side).filter((u) => u !== c.unit && u.hp < u.maxHp).sort((a, b) => b.maxHp - b.hp - (a.maxHp - a.hp))[0];
      return hurt ? asRefs(c.side, [hurt]) : [];
    }
    case "damaged": {
      const r = ev?.type === "damaged" ? findByUid(state, ev.uid) : null;
      return r ? [r] : [];
    }
    case "healed": {
      const r = ev?.type === "healed" ? findByUid(state, ev.uid) : null;
      return r ? [r] : [];
    }
    case "ownGeneral": {
      const g = units(state, c.side).find((u) => u.def.rank === "general");
      return g ? asRefs(c.side, [g]) : [];
    }
    case "chosen2": {
      const ch = c.chosen2;
      const u = ch && ch.kind === "unit" ? state.players[ch.side].board[ch.slot] : null;
      return u && ch ? [{ kind: "unit", side: ch.side, unit: u }] : [];
    }
    case "facing": {
      const u = c.slot >= 0 ? state.players[foe].board[c.slot] : null;
      return u && reach(u) ? asRefs(foe, [u]) : [];
    }
    case "facingBuilding": {
      const b = c.slot >= 0 ? state.players[foe].buildings[c.slot] : null;
      return b ? [{ kind: "building" as const, side: foe, slot: c.slot, building: b }] : [];
    }
    case "enemies":
      return [...asRefs(foe, targetable()), ...(withBuildings ? buildings(state, foe) : [])];
    case "allies":
      return asRefs(c.side, units(state, c.side).filter((u) => u !== c.unit));
    case "adjacent":
      return c.slot >= 0 ? asRefs(c.side, [c.slot - 1, c.slot + 1].map((s) => mine.board[s]).filter((u): u is Unit => !!u)) : [];
    case "randomEnemy": {
      const list = targetable();
      return list.length ? asRefs(foe, [list[Math.floor(nextRandom(state) * list.length)]]) : [];
    }
    case "strongestEnemy": {
      const best = targetable().sort((a, b) => b.hp - a.hp || b.attack - a.attack)[0];
      return best ? asRefs(foe, [best]) : [];
    }
    case "enemyKing":
      return [{ kind: "king", side: foe }];
    case "ownKing":
      return [{ kind: "king", side: c.side }];
    case "killer": {
      const r = ev?.type === "died" && ev.killerUid != null ? findByUid(state, ev.killerUid) : null;
      return r ? [r] : [];
    }
    case "randomEnemyAny": {
      const list: Ref[] = [...asRefs(foe, targetable()), { kind: "king", side: foe }];
      return [list[Math.floor(nextRandom(state) * list.length)]];
    }
    case "randomAlly": {
      const list = units(state, c.side).filter((u) => u !== c.unit);
      return list.length ? asRefs(c.side, [list[Math.floor(nextRandom(state) * list.length)]]) : [];
    }
    case "adjacentOne": {
      const near = c.slot >= 0 ? [c.slot - 1, c.slot + 1].map((s) => mine.board[s]).filter((u): u is Unit => !!u) : [];
      const weakest = near.sort((a, b) => a.hp + a.attack - (b.hp + b.attack))[0];
      return weakest ? asRefs(c.side, [weakest]) : [];
    }
    case "source": {
      const uid = ev?.type === "damaged" ? ev.sourceUid : ev?.type === "attack" ? ev.uid : ev?.type === "died" ? ev.killerUid : null;
      const r = uid === null || uid === undefined ? null : findByUid(state, uid);
      return r ? [r] : [];
    }
  }
}

/** Records a visual "projectile" from the card (or the king, for spells) carrying the effect to one of its targets. */
function projectile(state: GameState, c: Ctx, r: Ref, kind: "damage" | "heal", burst: boolean): void {
  const fromSlot: number | "king" = (c.unit || c.building) && c.slot >= 0 ? c.slot : "king";
  const toSlot: number | "king" = r.kind === "king" ? "king" : r.kind === "building" ? r.slot : state.players[r.side].board.indexOf(r.unit);
  if (toSlot !== "king" && toSlot < 0) return;
  if (fromSlot === toSlot && r.side === c.side) return; // a card healing itself: nothing travels
  state.trace.push({ type: "projectile", side: c.side, fromSlot, toSide: r.side, toSlot, kind, ...(burst ? { burst: true } : {}) });
}

function apply(state: GameState, c: Ctx, action: Action, ev: GameEvent | null): void {
  const n = (a: Amount | undefined) => amount(state, c, a, ev);
  switch (action.kind) {
    case "damage": {
      const dmg = n(action.amount);
      const targets = resolve(state, c, action.to, ev, action.to === "enemies");
      for (const r of targets) {
        if (state.winner !== null) return;
        projectile(state, c, r, "damage", targets.length > 1);
        if (r.kind === "king") hurtKing(state, r.side, dmg);
        else if (r.kind === "building") hurtBuilding(state, r.side, r.building, dmg);
        else hurtUnit(state, r.side, r.unit, dmg, c.unit, c.side);
      }
      return;
    }
    case "destroy": {
      const targets = resolve(state, c, action.to, ev, action.to === "enemies");
      for (const r of targets) {
        projectile(state, c, r, "damage", targets.length > 1);
        if (r.kind === "unit") hurtUnit(state, r.side, r.unit, Math.max(1, r.unit.hp), c.unit, c.side);
        else if (r.kind === "building") hurtBuilding(state, r.side, r.building, Math.max(1, r.building.hp));
      }
      return;
    }
    case "heal": {
      const targets = resolve(state, c, action.to, ev, false, action.where).filter((r) => r.kind !== "unit" || unitMatches(r.unit, action.where));
      for (const r of targets) {
        const a = action.amount;
        const maxHp = r.kind === "unit" ? r.unit.maxHp : r.kind === "building" ? r.building.maxHp : 0;
        const amt = typeof a === "object" && "pct" in a && a.of === "targetMaxHp" ? Math.floor((maxHp * a.pct) / 100) : n(a);
        if (r.kind === "king" && kingHealBlocked(state, r.side)) continue;
        projectile(state, c, r, "heal", targets.length > 1);
        if (r.kind === "king") state.players[r.side].kingHp += amt;
        else if (r.kind === "building") r.building.hp = Math.min(r.building.maxHp, r.building.hp + amt);
        else healUnit(state, r.side, r.unit, amt);
      }
      return;
    }
    case "buff": {
      const atk = n(action.attack);
      const hp = n(action.hp);
      for (const r of resolve(state, c, action.to, ev, false, action.where)) {
        if (r.kind === "unit" && !unitMatches(r.unit, action.where)) continue;
        if (r.kind === "unit") {
          r.unit.attack = Math.max(0, r.unit.attack + atk);
          r.unit.maxHp += hp;
          r.unit.hp += hp;
        } else if (r.kind === "building") {
          r.building.maxHp += hp;
          r.building.hp += hp;
        }
      }
      return;
    }
    case "draw":
      for (let i = 0, count = n(action.count); i < count && state.winner === null; i++) drawCard(state, c.side);
      return;
    case "fetch": {
      const p = state.players[c.side];
      for (let i = 0, count = action.count === undefined ? 1 : n(action.count); i < count; i++) {
        const options = p.deck.flatMap((d, j) => (cardMatches(d, action.filter) ? [j] : []));
        if (!options.length) break;
        const [card] = p.deck.splice(options[Math.floor(nextRandom(state) * options.length)], 1);
        p.hand.push(card);
        emit(state, { type: "draw", side: c.side, failed: false });
      }
      return;
    }
    case "energy":
      state.players[c.side].energy += n(action.amount);
      return;
    case "summon":
      for (let i = 0, count = action.count === undefined ? 1 : n(action.count); i < count; i++) {
        let card = action.card;
        if (action.cycle?.length && c.unit) {
          card = action.cycle[(c.unit.cycle ?? 0) % action.cycle.length];
          c.unit.cycle = (c.unit.cycle ?? 0) + 1;
        }
        const made = summonUnit(state, c.side, card, action.onSlot ? c.slot : undefined);
        if (made && made.def === card) made.summoned = true;
      }
      return;
    case "placeFromHand": {
      const p = state.players[c.side];
      for (const card of [...p.hand]) {
        if ((card.kind && card.kind !== "creature") || costOf(card) > action.maxCost || !p.board.some((u) => !u)) continue;
        p.hand.splice(p.hand.indexOf(card), 1);
        summonUnit(state, c.side, card);
      }
      return;
    }
    case "triggerDeath":
      for (const r of resolve(state, c, action.to, ev)) if (r.kind === "unit") fireDeath(state, r.side, r.unit);
      return;
    case "devour": {
      if (!c.unit) return;
      const prey = resolve(state, c, action.of ?? "adjacent", ev).flatMap((r) => (r.kind === "unit" ? [r.unit] : []));
      for (const u of prey) {
        c.unit.attack += u.attack;
        c.unit.maxHp += u.maxHp;
        c.unit.hp += u.maxHp;
      }
      for (const u of prey) hurtUnit(state, c.side, u, Math.max(1, u.hp), c.unit, c.side);
      return;
    }
    case "eat": {
      const eaters = action.to ? resolve(state, c, action.to, ev, false, action.where).flatMap((r) => (r.kind === "unit" && unitMatches(r.unit, action.where) ? [r.unit] : [])) : c.unit ? [c.unit] : [];
      for (const me of eaters) {
        if (!state.players[c.side].board.includes(me)) continue;
        const from = action.from ?? "ally";
        const cheaper = (u: Unit) => u !== me && costOf(u.def) < costOf(me.def);
        const foeSide = c.side === 0 ? 1 : 0;
        const enemies = from === "ally" ? [] : units(state, foeSide).filter((u) => cheaper(u) && canTarget(me, u) && (!action.hpBelowAttack || u.hp < me.attack)).sort((a, b) => b.attack + b.hp - (a.attack + a.hp));
        const allies = from === "enemy" ? [] : units(state, c.side).filter(cheaper).sort((a, b) => a.attack + a.hp - (b.attack + b.hp));
        const prey = enemies[0] ?? allies[0];
        if (!prey) continue;
        const preySide = enemies[0] ? foeSide : c.side;
        if (action.gain.includes("stats")) {
          me.attack += prey.attack;
          me.maxHp += prey.maxHp;
          me.hp += prey.maxHp;
        }
        const kwNow = { ...(me.keywords ?? me.def.keywords ?? {}) };
        if (action.gain.includes("haste")) kwNow.haste = true;
        if (action.gain.includes("multihit")) kwNow.multihit = Math.max(kwNow.multihit ?? 0, 1 + costOf(prey.def));
        me.keywords = kwNow;
        hurtUnit(state, preySide, prey, Math.max(1, prey.hp), me, c.side);
      }
      return;
    }
    case "devourPlaced": {
      const r = ev?.type === "played" ? findByUid(state, ev.uid) : null;
      if (!r || r.kind !== "unit") return;
      const me = r.unit;
      const foeSide = r.side === 0 ? 1 : 0;
      const prey = units(state, foeSide).filter((u) => costOf(u.def) <= action.maxCost && u.hp * action.ratio <= me.attack && canTarget(me, u)).sort((a, b) => b.attack + b.hp - (a.attack + a.hp))[0];
      if (!prey) return;
      me.attack += prey.attack;
      me.maxHp += prey.maxHp;
      me.hp += prey.maxHp;
      hurtUnit(state, foeSide, prey, Math.max(1, prey.hp), me, r.side);
      return;
    }
    case "poison": {
      const dmg = n(action.amount);
      for (const r of resolve(state, c, action.to, ev)) if (r.kind === "unit") r.unit.poisoned = { dmg: Math.max(dmg, r.unit.poisoned?.dmg ?? 0), turns: action.turns ?? 3 };
      return;
    }
    case "mimic": {
      const t = resolve(state, c, action.of, ev)[0];
      if (!c.unit || t?.kind !== "unit") return;
      c.unit.attack = t.unit.attack;
      c.unit.maxHp = t.unit.maxHp;
      c.unit.hp = t.unit.maxHp;
      return;
    }
    case "createInHand":
      state.players[c.side].hand.push(action.card);
      return;
    case "transform": {
      const u = c.unit;
      const p = state.players[c.side];
      const slot = u ? p.board.indexOf(u) : -1;
      if (!u || slot < 0 || (u.age ?? 0) < action.afterTurns) return;
      p.board[slot] = null;
      const back = placeUnit(state, c.side, action.card, slot);
      back.hp = Math.max(1, Math.ceil((back.maxHp * action.hpPct) / 100));
      return;
    }
    case "duel": {
      const f = resolve(state, c, action.fighter, ev)[0];
      const o = resolve(state, c, action.foe, ev)[0];
      if (f?.kind === "unit" && o?.kind === "unit" && f.unit !== o.unit) duelToDeath(state, f.side, f.unit, o.unit);
      return;
    }
    case "evade":
      if (c.unit) c.unit.evade = true;
      return;
    case "extraAttack": {
      if (action.to) {
        // Every selected card attacks once more, one after the other.
        const units = resolve(state, c, action.to, ev, false, action.where).flatMap((r) => (r.kind === "unit" && unitMatches(r.unit, action.where) ? [r.unit] : []));
        for (const u of units) attackAgain(state, c.side, u, action.at);
        return;
      }
      // A card's own effect, or a spell: the card the player picked attacks one more time right now.
      const ch = c.chosen;
      const unit = c.unit ?? (ch && ch.kind === "unit" ? state.players[ch.side].board[ch.slot] : null);
      if (unit) attackAgain(state, c.side, unit, action.at);
      return;
    }
    case "scaleAttack": {
      for (const r of resolve(state, c, action.to, ev, false, action.where)) {
        if (r.kind === "unit" && unitMatches(r.unit, action.where)) r.unit.attack = Math.max(0, Math.floor((r.unit.attack * (100 + action.pct)) / 100));
      }
      return;
    }
    case "duelChain": {
      const fighter = resolve(state, c, action.fighter, ev)[0];
      if (!fighter || fighter.kind !== "unit") return;
      const foeSide = fighter.side === 0 ? 1 : 0;
      const foes = state.players[foeSide].board.filter((u): u is Unit => !!u);
      for (const foe of foes) {
        if (state.winner !== null || !state.players[fighter.side].board.includes(fighter.unit)) return;
        if (!state.players[foeSide].board.includes(foe)) continue;
        duelToDeath(state, fighter.side, fighter.unit, foe);
        if (state.players[fighter.side].board.includes(fighter.unit)) healUnit(state, fighter.side, fighter.unit, action.heal);
      }
      return;
    }
    case "duelLine": {
      const side = c.side;
      const foeSide = side === 0 ? 1 : 0;
      const line = (s: 0 | 1, f?: CardFilter) => state.players[s].board.filter((u): u is Unit => !!u && (s !== side || unitMatches(u, f)));
      const allies = line(side, action.where);
      const foes = line(foeSide);
      const alive = (s: 0 | 1, u: Unit) => state.players[s].board.includes(u);
      let i = 0;
      let j = 0;
      let allyChallenges = true;
      for (let guard = 0; guard < 100 && state.winner === null; guard++) {
        while (i < allies.length && !alive(side, allies[i])) i++;
        while (j < foes.length && !alive(foeSide, foes[j])) j++;
        if (i >= allies.length || j >= foes.length) return;
        const [a, f] = [allies[i], foes[j]];
        if (allyChallenges) duelToDeath(state, side, a, f);
        else duelToDeath(state, foeSide, f, a);
        const [aAlive, fAlive] = [alive(side, a), alive(foeSide, f)];
        if (aAlive && !fAlive) allyChallenges = true;
        else if (!aAlive && fAlive) allyChallenges = false;
        else {
          // Both gone (or neither can hurt the other): the next two face each other, the friendly one first.
          i += aAlive ? 1 : 0;
          j += fAlive ? 1 : 0;
          allyChallenges = true;
        }
      }
      return;
    }
    case "preventDeaths":
      state.players[c.side].deathWardTurn = state.turn;
      return;
    case "reviveFromGraveyard": {
      const p = state.players[c.side];
      for (let i = 0, count = action.count === undefined ? 1 : n(action.count); i < count && state.winner === null; i++) {
        const free = SUMMON_ORDER.some((s) => !p.board[s]);
        const options = p.graveyard.flatMap((d, j) => ((!d.kind || d.kind === "creature") && !d.token && !(action.notSelf && d.id === c.def.id) && cardMatches(d, action.filter) ? [j] : []));
        if (!free || !options.length) break;
        const [def] = p.graveyard.splice(options[Math.floor(nextRandom(state) * options.length)], 1);
        summonUnit(state, c.side, def);
      }
      return;
    }
    case "discard": {
      const side = action.of === "own" ? c.side : c.side === 0 ? 1 : 0;
      const p = state.players[side];
      let done = 0;
      for (let i = 0, count = action.count === "all" ? p.hand.length : n(action.count); i < count && p.hand.length && state.winner === null; i++) {
        const [card] = p.hand.splice(Math.floor(nextRandom(state) * p.hand.length), 1);
        p.graveyard.push(card);
        done++;
        emit(state, { type: "discarded", side, card });
      }
      if (action.redraw) for (let i = 0; i < done && state.winner === null; i++) drawCard(state, side);
      return;
    }
    case "shelter":
      return; // passive only: see hurtUnit
    case "summonCopies": {
      if (!c.unit) return;
      const copy: CardDef = { ...c.def, effects: c.def.effects?.filter((e) => !e.do.some((a) => a.kind === "summonCopies")) };
      for (let i = 0, count = n(action.count); i < count; i++) {
        const made = summonUnit(state, c.side, copy);
        if (made && made.def === copy) made.summoned = true;
      }
      return;
    }
    case "evolve": {
      const p = state.players[c.side];
      const evolveOne = (target: Unit): void => {
        const tier = tierOf(target.def);
        const options = evolvePool.filter((d) => !d.token && (!d.kind || d.kind === "creature") && d.rank !== "general" && costOf(d) === costOf(target.def) + 1 && tierOf(d) === tier && cardMatches(d, action.filter));
        const slot = p.board.indexOf(target);
        if (!options.length || slot < 0) return;
        const next = options[Math.floor(nextRandom(state) * options.length)];
        p.board[slot] = null;
        placeUnit(state, c.side, next, slot);
      };
      if (action.all) {
        for (const u of units(state, c.side).filter((u) => u !== c.unit && u.def.rank !== "general" && cardMatches(u.def, action.filter))) evolveOne(u);
        return;
      }
      const groups = new Map<number, Unit[]>();
      for (const u of units(state, c.side)) if (u !== c.unit) groups.set(costOf(u.def), [...(groups.get(costOf(u.def)) ?? []), u]);
      const trios = [...groups.values()].filter((g) => g.length >= 3);
      if (!trios.length) return;
      const trio = trios[Math.floor(nextRandom(state) * trios.length)];
      evolveOne(trio[Math.floor(nextRandom(state) * trio.length)]);
      return;
    }
    case "noKingHeal":
      return; // passive only: see kingHealBlocked
    case "silence":
      return; // passive only: see sideSilenced
    case "grantLifestealTurn":
      for (const r of resolve(state, c, action.to, ev, false, action.where)) if (r.kind === "unit" && unitMatches(r.unit, action.where)) r.unit.lifestealTurn = state.turn;
      return;
    case "duplicate":
      if (c.unit) {
        // `mirror`: the copy appears on the symmetric slot when it is free (better for strategy), else on the first free one.
        const mirror = BOARD_SIZE - 1 - c.slot;
        const free = action.mirror && c.slot >= 0 && !state.players[c.side].board[mirror];
        // The copy does not duplicate again: every effect of it that duplicates (on play, on a spell...) is removed.
        const copy: CardDef = { ...c.def, effects: c.def.effects?.filter((e) => !e.do.some((a) => a.kind === "duplicate")) };
        const made = summonUnit(state, c.side, copy, free ? mirror : undefined);
        if (made && made.def === copy) made.summoned = true;
      }
      return;
    case "echo":
    case "grantEffect":
    case "grantKeyword":
    case "grantMultihit":
    case "grantOrders":
    case "grantFinisher":
      return; // passive only
    case "win":
      if (state.winner === null) state.winner = c.side;
      return;
    case "freePlay": {
      const p = state.players[c.side];
      const slot = SUMMON_ORDER.find((s) => !p.board[s]);
      const isCreature = (d: CardDef) => !d.kind || d.kind === "creature";
      if ((action.from ?? "deck") === "deck") {
        // A random matching creature from the deck, placed at once.
        const options = p.deck.flatMap((d, i) => (isCreature(d) && cardMatches(d, action.filter) ? [i] : []));
        if (options.length && slot !== undefined) playFromDeck(state, c.side, options[Math.floor(nextRandom(state) * options.length)], slot);
        return;
      }
      p.freePlays.push(action.filter);
      if (!action.random) return; // the player will choose during the placement phase
      const options = p.hand.flatMap((d, i) => (isCreature(d) && cardMatches(d, action.filter) ? [i] : []));
      if (options.length && slot !== undefined) playFree(state, options[Math.floor(nextRandom(state) * options.length)], slot, c.side);
      else p.freePlays.pop();
      return;
    }
    case "aura":
    case "grantType":
      return; // passive only: handled by refreshAuras
  }
}

/** Resolves a spell's actions for `side` (the engine moves the card and emits the `spell` event). */
export function castSpell(state: GameState, side: 0 | 1, def: CardDef, chosen: Choice | null, chosen2: Choice | null = null): void {
  const ctx: Ctx = { side, slot: -1, unit: null, building: null, spell: true, chosen, chosen2, def, deck: false };
  for (const action of def.spell?.do ?? []) {
    if (state.winner !== null) return;
    apply(state, ctx, action, null);
  }
  // Equipment stays counted on the card it was used on.
  if (def.equipment && chosen?.kind === "unit") {
    const u = state.players[chosen.side].board[chosen.slot];
    if (u) u.equipped = (u.equipped ?? 0) + 1;
  }
}

/** For effects about another card: does the card the event is about match the effect's `subject` filter? */
function subjectOk(state: GameState, e: Effect, ev: GameEvent): boolean {
  if (!e.subject) return true;
  if (e.on === "allyKill" && ev.type === "died") {
    const killer = ev.killerUid == null ? null : findByUid(state, ev.killerUid);
    return !!killer && killer.kind === "unit" && unitMatches(killer.unit, e.subject);
  }
  if (e.on === "allyPlay" && ev.type === "played") {
    const played = findByUid(state, ev.uid);
    return !!played && played.kind === "unit" && unitMatches(played.unit, e.subject);
  }
  const u = ev.type === "damaged" || ev.type === "healed" ? findByUid(state, ev.uid) : ev.type === "died" ? { kind: "unit" as const, unit: ev.unit } : null;
  return !!u && u.kind === "unit" && unitMatches(u.unit, e.subject);
}

/** Board effects only work from the board, deck effects only from the deck list. */
const zoneOk = (c: Ctx, e: Effect): boolean => (c.deck ? e.zone === "deck" : e.zone !== "deck");

/** Does the player's side currently replace the fatigue damage (e.g. a Demon General in the deck)? */
export function fatigueReplaced(state: GameState, side: 0 | 1): boolean {
  return carriersOf(state, null).some(
    (c) => c.side === side && (c.def.effects ?? []).some((e) => e.replaces === "fatigue" && e.on === "drawFailed" && zoneOk(c, e) && holds(state, c, e.if)),
  );
}

/** Does a passive "noKingHeal" (e.g. Lucifer, from the deck) stop the side's king from being healed? */
export function kingHealBlocked(state: GameState, side: 0 | 1): boolean {
  return carriersOf(state, null).some((c) => c.side === side && (c.def.effects ?? []).some((e) => e.on === "passive" && zoneOk(c, e) && holds(state, c, e.if) && e.do.some((a) => a.kind === "noKingHeal")));
}

const hasSilencer = (state: GameState, side: 0 | 1): boolean =>
  state.players[side].board.some((u) => !!u && (u.def.effects ?? []).some((e) => e.on === "passive" && e.do.some((x) => x.kind === "silence")));

/** Are the creatures of `side` silenced (no text at all) by a "silence" passive of the opponent's board? Two silencers cancel each other. */
export function sideSilenced(state: GameState, side: 0 | 1): boolean {
  return hasSilencer(state, side === 0 ? 1 : 0) && !hasSilencer(state, side);
}

/** Every card and building that carries effects, in resolution order (active player first, left to right). */
function carriersOf(state: GameState, ev: GameEvent | null): Ctx[] {
  const out: Ctx[] = [];
  const order: (0 | 1)[] = state.current === 0 ? [0, 1] : [1, 0];
  const base = (side: 0 | 1, slot: number) => ({ side, slot, spell: false, chosen: null, deck: false });
  for (const side of order) {
    const p = state.players[side];
    const silenced = sideSilenced(state, side);
    for (let slot = 0; slot < BOARD_SIZE; slot++) {
      const unit = p.board[slot];
      if (unit && silenced) { /* a silenced creature has no text: it carries no effect */ }
      else if (unit) out.push({ ...base(side, slot), unit, building: null, def: unit.def });
      // A card that just died is already off the board but must still resolve its own "death" effects.
      else if (!silenced && ev?.type === "died" && ev.side === side && ev.slot === slot) out.push({ ...base(side, slot), unit: ev.unit, building: null, def: ev.unit.def });
      const building = p.buildings[slot];
      if (building) out.push({ ...base(side, slot), unit: null, building, def: building.def });
      else if (ev?.type === "buildingDestroyed" && ev.side === side && ev.slot === slot) out.push({ ...base(side, slot), unit: null, building: ev.building, def: ev.building.def });
    }
    // Enchantments already cast: their effects stay active for the rest of the duel.
    for (const def of p.enchantments) out.push({ ...base(side, -1), unit: null, building: null, def });
    // Cards of the deck list whose effects work from the deck, wherever the card is right now.
    for (const def of p.decklist) {
      if (def.effects?.some((e) => e.zone === "deck")) out.push({ ...base(side, -1), deck: true, unit: null, building: null, def });
    }
  }
  return out;
}

type Echo = { side: 0 | 1; on?: Trigger; where?: CardFilter };

/** Passive "echo" effects currently active: effects of the matching friendly cards happen twice. */
function activeEchoes(state: GameState): Echo[] {
  const out: Echo[] = [];
  for (const c of carriersOf(state, null)) {
    for (const e of c.def.effects ?? []) {
      if (e.on !== "passive" || !zoneOk(c, e) || !holds(state, c, e.if)) continue;
      for (const a of e.do) if (a.kind === "echo") out.push({ side: c.side, on: a.on, where: a.where });
    }
  }
  return out;
}

/** Effects granted by passive "grantEffect" actions of cards in the deck list (e.g. a General). */
function grantedFor(state: GameState, c: Ctx): Effect[] {
  if (!c.unit) return [];
  const out: Effect[] = [];
  for (const def of state.players[c.side].decklist) {
    for (const e of def.effects ?? []) {
      if (e.on !== "passive" || e.zone !== "deck") continue;
      const dctx: Ctx = { side: c.side, slot: -1, unit: null, building: null, spell: false, chosen: null, def, deck: true };
      if (!holds(state, dctx, e.if)) continue;
      for (const a of e.do) if (a.kind === "grantEffect" && unitMatches(c.unit, a.where)) out.push(a.effect);
    }
  }
  return out;
}

const echoTimes = (echoes: Echo[], c: Ctx, e: Effect): number =>
  echoes.some((x) => x.side === c.side && (!x.on || x.on === e.on) && matchesFilter(c.def, c.unit ? effectiveTypes(c.unit) : (c.def.types ?? []), x.where)) ? 2 : 1;

/** Fires the "death" effects of a card still on the board, as if it had just died (Pita, Fournaise...). */
function fireDeath(state: GameState, side: 0 | 1, unit: Unit): void {
  if (sideSilenced(state, side)) return; // a silenced creature has no text
  const slot = state.players[side].board.indexOf(unit);
  const c: Ctx = { side, slot, unit, building: null, spell: false, chosen: null, def: unit.def, deck: false };
  const ev: GameEvent = { type: "died", side, slot, uid: unit.uid, card: unit.def, unit, killerUid: null };
  const echoes = activeEchoes(state);
  for (const e of [...(unit.def.effects ?? []), ...grantedFor(state, c)]) {
    if (e.on !== "death" || !zoneOk(c, e) || !holds(state, c, e.if)) continue;
    for (let k = echoTimes(echoes, c, e); k > 0; k--) for (const action of e.do) if (state.winner === null) apply(state, c, action, ev);
  }
}

/** The event-bus handler: lets every card and building react to `ev`. */
function runEffects(state: GameState, ev: GameEvent): void {
  let echoes: Echo[] | null = null;
  for (const c of carriersOf(state, ev)) {
    const effects = [...(c.def.effects ?? []), ...grantedFor(state, c)];
    const owner = c.unit ?? c.building;
    for (let i = 0; i < effects.length; i++) {
      const e = effects[i];
      if (state.winner !== null) return;
      if (!zoneOk(c, e)) continue;
      const p = state.players[c.side];
      const alive = c.deck || c.slot < 0 || (c.unit ? p.board[c.slot] === c.unit : p.buildings[c.slot] === c.building);
      if (!alive && e.on !== "death") continue;
      if (!(matches(state, e, c, ev) && holds(state, c, e.if) && subjectOk(state, e, ev))) continue;
      const age = c.unit?.age ?? c.building?.age ?? 0;
      if (e.every && (age <= 0 || age % e.every !== 0)) continue;
      if (e.oncePerTurn && owner) {
        if (owner.fired?.[i] === state.turn) continue;
        (owner.fired ??= {})[i] = state.turn;
      }
      echoes ??= activeEchoes(state);
      for (let k = echoTimes(echoes, c, e); k > 0; k--) for (const action of e.do) if (state.winner === null) apply(state, c, action, ev);
    }
  }
}

/**
 * Recomputes every passive bonus: granted types first (so filters see them), then stat auras.
 * Stat bonuses are applied as deltas on `attack` / `maxHp` / `hp`, so the rest of the engine needs no special case.
 */
export function refreshAuras(state: GameState): void {
  const all = ([0, 1] as const).flatMap((side) => units(state, side));
  for (const side of [0, 1] as const) {
    const silenced = sideSilenced(state, side);
    for (const u of units(state, side)) if (!!u.silenced !== silenced) u.silenced = silenced;
  }
  const carriers = carriersOf(state, null).filter((c) => c.def.effects?.some((e) => e.on === "passive"));
  const passives = (c: Ctx) => (c.def.effects ?? []).filter((e) => e.on === "passive" && zoneOk(c, e) && holds(state, c, e.if));

  const types = new Map<Unit, string[]>();
  for (const c of carriers) {
    for (const e of passives(c)) {
      for (const a of e.do) {
        if (a.kind !== "grantType") continue;
        for (const r of resolve(state, c, a.to, null)) {
          if (r.kind === "unit" && unitMatches(r.unit, a.where)) types.set(r.unit, [...(types.get(r.unit) ?? []), a.type]);
        }
      }
    }
  }
  for (const u of all) {
    const granted = types.get(u) ?? [];
    if ((u.auraTypes ?? []).join() !== granted.join()) u.auraTypes = granted;
  }

  // Granted keywords: unconditional grants first, then the ones that need a keyword the card already has.
  const granted = new Map<Unit, Keywords>();
  const hasKw = (u: Unit, k: "haste" | "bushido" | "piercing") => !!(u.keywords ?? u.def.keywords)?.[k] || !!granted.get(u)?.[k];
  for (const pass of [false, true]) {
    for (const c of carriers) {
      for (const e of passives(c)) {
        for (const a of e.do) {
          if (a.kind !== "grantKeyword" || !!a.ifHas !== pass) continue;
          for (const r of resolve(state, c, a.to, null)) {
            if (r.kind !== "unit" || !unitMatches(r.unit, a.where) || (a.ifHas && !hasKw(r.unit, a.ifHas))) continue;
            granted.set(r.unit, { ...(granted.get(r.unit) ?? {}), [a.keyword]: true });
          }
        }
      }
    }
  }
  // Extra strikes (Multihit) and order rights.
  const orders = new Set<Unit>();
  const finishers = new Set<Unit>();
  for (const c of carriers) {
    for (const e of passives(c)) {
      for (const a of e.do) {
        if (a.kind !== "grantMultihit" && a.kind !== "grantOrders" && a.kind !== "grantFinisher") continue;
        for (const r of resolve(state, c, a.to, null)) {
          if (r.kind !== "unit" || !unitMatches(r.unit, a.where)) continue;
          if (a.kind === "grantOrders") orders.add(r.unit);
          else if (a.kind === "grantFinisher") finishers.add(r.unit);
          else {
            const g = granted.get(r.unit) ?? {};
            const base = g.multihit ?? (r.unit.keywords ?? r.unit.def.keywords)?.multihit ?? 1;
            const more = Math.max(0, amount(state, c, a.strikes, null));
            if (more > 0) granted.set(r.unit, { ...g, multihit: base + more });
          }
        }
      }
    }
  }
  for (const u of all) {
    const g = granted.get(u);
    if (JSON.stringify(g ?? null) !== JSON.stringify(u.auraKw ?? null)) u.auraKw = g;
    if (!!u.auraFinisher !== finishers.has(u)) u.auraFinisher = finishers.has(u);
    if (!!u.auraOrders !== orders.has(u)) {
      u.auraOrders = orders.has(u);
      if (!u.auraOrders) u.order = undefined;
    }
  }

  const want = new Map<Unit, { atk: number; hp: number }>();
  for (const c of carriers) {
    for (const e of passives(c)) {
      for (const a of e.do) {
        if (a.kind !== "aura") continue;
        for (const r of resolve(state, c, a.to, null)) {
          if (r.kind !== "unit" || !unitMatches(r.unit, a.where)) continue;
          const w = want.get(r.unit) ?? { atk: 0, hp: 0 };
          w.atk += amount(state, c, a.attack, null);
          w.hp += amount(state, c, a.hp, null);
          want.set(r.unit, w);
        }
      }
    }
  }
  for (const u of all) {
    const w = want.get(u) ?? { atk: 0, hp: 0 };
    const dAtk = w.atk - (u.auraAtk ?? 0);
    const dHp = w.hp - (u.auraHp ?? 0);
    if (dAtk === 0 && dHp === 0) continue;
    u.attack += dAtk;
    u.maxHp += dHp;
    u.hp = dHp > 0 ? u.hp + dHp : Math.min(u.hp, u.maxHp);
    u.auraAtk = w.atk;
    u.auraHp = w.hp;
  }
}

onEvent(runEffects);
onSettled(refreshAuras);
