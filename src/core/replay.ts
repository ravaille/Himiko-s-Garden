import type { GameEvent, GameState } from "./types";

/**
 * Replay of a turn's attacks on a copy of the board as it was before them (ui/app.ts shows it blow by blow).
 * Applies one event of `state.trace` to that copy. Cards that appear during the turn are taken from `final`.
 * Changes that are not events (auras, permanent buffs, king healing, revival) only show up once the real state takes over.
 */
export function applyEvent(shown: GameState, ev: GameEvent, final: GameState): void {
  switch (ev.type) {
    case "damaged": {
      const u = shown.players[ev.side].board[ev.slot];
      if (u && u.uid === ev.uid) u.hp -= ev.amount;
      return;
    }
    case "healed": {
      const u = shown.players[ev.side].board[ev.slot];
      if (u && u.uid === ev.uid) u.hp = Math.min(u.maxHp, u.hp + ev.amount);
      return;
    }
    case "kingHit":
      shown.players[ev.side].kingHp -= ev.amount;
      return;
    case "died":
      if (shown.players[ev.side].board[ev.slot]?.uid === ev.uid) shown.players[ev.side].board[ev.slot] = null;
      return;
    case "played": {
      const u = final.players[ev.side].board[ev.slot];
      if (u && u.uid === ev.uid && !shown.players[ev.side].board[ev.slot]) shown.players[ev.side].board[ev.slot] = structuredClone(u);
      return;
    }
    case "buildingDestroyed":
      shown.players[ev.side].buildings[ev.slot] = null;
      return;
    default:
      return;
  }
}
