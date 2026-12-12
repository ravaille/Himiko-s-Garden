import type { CardDef } from "../core/types";
import { ARCHETYPES, SETS, archetypesOf } from "./sets";

/**
 * Which sets sell packs. The first three are open; the others show a lock ("TO BE ADDED LATER") until they have enough cards
 * (Romain, 2026-12-12). A card belongs to every set of its archetypes, so a card shared by two sets can come out of both.
 */
export type SetName = (typeof SETS)[number];
export const OPEN_SETS: SetName[] = ["Himiko's protector", "Earth invader", "Beast and creature"];
export const isOpen = (set: SetName): boolean => OPEN_SETS.includes(set);

/** The archetypes of a set, for the pack's cover. */
export const archetypesOfSet = (set: SetName): string[] => ARCHETYPES.filter((a) => a.set === set).map((a) => a.label);

/** The sets a card can be drawn from. */
export const setsOf = (def: CardDef): SetName[] => [...new Set(archetypesOf(def).map((a) => a.set))];

/** Every card (tokens excluded) of a set. */
export const cardsOfSet = (set: SetName, all: CardDef[]): CardDef[] => all.filter((c) => !c.token && setsOf(c).includes(set));
