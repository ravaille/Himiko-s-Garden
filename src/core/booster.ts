import type { CardDef, Tier } from "./types";
import { TIER_ORDER, tierOf } from "./tiers";
import { nextRandom } from "./rng";

/**
 * Boosters and shops (docs/design/40-boosters-et-boutique.md). Pure logic: the pool of cards is handed in, nothing here
 * knows the sets (data/boosters.ts does) and everything is seeded, so a shop stock or a pack can be replayed.
 */

/** One pack = one set, 5 cards, 100 H# (Romain, 2026-12-12: "tout sera câblé sur le prix d'un pack"). */
export const PACK_SIZE = 5;
export const PACK_PRICE = 100;
/** The free pack comes back every 20 real minutes (and at once after a defeat). */
export const FREE_PACK_MINUTES = 20;

export type Odds = Record<Tier, number>;
/**
 * Chances (%) of each tier for one card of a pack, by game stage (Romain, 2026-12-12): at the start S 0.01, A 1, B 5, C 30, the rest D.
 * Each important trainer beaten (right hands and champions) adds S +0.02, A +0.2, B +0.5; C and D shrink or grow together,
 * keeping their starting proportion. After 5 right hands and 5 champions: S 0.21, A 3, B 10.
 */
export const START_ODDS = { S: 0.01, A: 1, B: 5, C: 30 };
export const ODDS_STEP = { S: 0.02, A: 0.2, B: 0.5 };
export function packOdds(importantBeaten: number): Odds {
  const n = Math.max(0, importantBeaten);
  const S = START_ODDS.S + ODDS_STEP.S * n;
  const A = START_ODDS.A + ODDS_STEP.A * n;
  const B = START_ODDS.B + ODDS_STEP.B * n;
  const rest = Math.max(0, 100 - S - A - B);
  const startRest = 100 - START_ODDS.S - START_ODDS.A - START_ODDS.B;
  const C = (rest * START_ODDS.C) / startRest;
  return { D: rest - C, C, B, A, S };
}
/** Romain also said "no S cards in boosters" (2026-12-12) next to the S odds above: set to false to take S out of the packs. */
export const MYTHIC_IN_PACKS = true;
/** Chance (%) of each tier for the random slots of a shop (a third of the pack's chances for the rare tiers). */
export const SHOP_ODDS: Odds = { D: 73.9, C: 20, B: 5, A: 1, S: 0.1 };

/** What a shop sells a card for, and what it pays for it (docs/design/15). S cards are never sold by a normal shop. */
export const BUY_PRICE: Record<Tier, number> = { D: 20, C: 50, B: 80, A: 150, S: 400 };
export const SELL_PRICE: Record<Tier, number> = { D: 5, C: 15, B: 20, A: 30, S: 60 };

const playable = (pool: CardDef[]): CardDef[] => pool.filter((c) => !c.token);

function rollTier(odds: Odds, present: Tier[], rng: { rngState: number }): Tier {
  const live = TIER_ORDER.filter((t) => present.includes(t));
  const total = live.reduce((n, t) => n + odds[t], 0);
  let r = nextRandom(rng) * total;
  for (const t of live) {
    r -= odds[t];
    if (r < 0) return t;
  }
  return live[live.length - 1];
}

function pick(pool: CardDef[], tier: Tier, rng: { rngState: number }): CardDef {
  const of = pool.filter((c) => tierOf(c) === tier);
  return of[Math.floor(nextRandom(rng) * of.length)];
}

/** Opens a pack: 5 cards of the set. If all five are common, one becomes uncommon (docs/design/15). */
export function openPack(pool: CardDef[], rng: { rngState: number }, odds: Odds = packOdds(0)): CardDef[] {
  const cards = playable(pool);
  const live: Odds = MYTHIC_IN_PACKS ? odds : { ...odds, S: 0 };
  if (!cards.length) return [];
  const present = TIER_ORDER.filter((t) => cards.some((c) => tierOf(c) === t));
  const out = Array.from({ length: PACK_SIZE }, () => pick(cards, rollTier(live, present, rng), rng));
  if (out.every((c) => tierOf(c) === "D") && present.includes("C")) out[Math.floor(nextRandom(rng) * PACK_SIZE)] = pick(cards, "C", rng);
  return out;
}

export const SHOP_SIZE = 12;
export interface ShopItem {
  card: CardDef;
  price: number;
}

/** The shop's stock: 1 rare and 2 uncommon guaranteed, the rest at the shop's odds (no mythic here), priced by tier. */
export function shopStock(pool: CardDef[], rng: { rngState: number }): ShopItem[] {
  const cards = playable(pool).filter((c) => tierOf(c) !== "S");
  if (!cards.length) return [];
  const present = TIER_ORDER.filter((t) => cards.some((c) => tierOf(c) === t));
  const tiers: Tier[] = ["B", "C", "C"].filter((t) => present.includes(t as Tier)) as Tier[];
  while (tiers.length < SHOP_SIZE) tiers.push(rollTier({ ...SHOP_ODDS, S: 0 }, present, rng));
  return tiers.map((t) => {
    const card = pick(cards, t, rng);
    return { card, price: BUY_PRICE[t] };
  });
}

/** A seed that is the same for everyone during one 20-minute slot of one shop: reloading the page does not reroll it. */
export function shopSeed(shopId: string, now: number): number {
  const slot = Math.floor(now / (FREE_PACK_MINUTES * 60_000));
  let h = 2166136261 ^ slot;
  for (let i = 0; i < shopId.length; i++) h = Math.imul(h ^ shopId.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Milliseconds until the free pack is ready (0 = ready now). `readyAt` is the saved timestamp (0 or missing = ready). */
export const freePackWait = (readyAt: number | undefined, now: number): number => Math.max(0, (readyAt ?? 0) - now);
export const nextFreePackAt = (now: number): number => now + FREE_PACK_MINUTES * 60_000;
