/**
 * Voluntary switch limits and the switch offer (owner direction v0.64, track SWITCH-K). Every
 * tuning number for switching lives here.
 *
 * A voluntary switch is one chosen as the turn's action (a plain switch or a Withdraw Call).
 * Replacing a fainted Kindrel, a switch taken from the switch offer and a switch forced by a
 * move, trait or item are not voluntary and are never limited.
 */
import type { SideView, SlotIndex } from '../../../contracts/battle';
import type { BattleState, KindrelState } from './state';

export const SWITCH_RULES = Object.freeze({
  /** Own turns an incoming Kindrel must stay in before its side may switch it out by choice. */
  SETTLE_TURNS: 2,
  /** Voluntary switches per side per battle. */
  MAX_VOLUNTARY: 3,
  /** The lowest AI tier that may switch by choice (Wild 0 and Basic 1 never do). */
  AI_MIN_TIER: 2,
  /** The switch offer's default (Options can turn it off). */
  OFFER_DEFAULT: true,
});

/** Own turns the Kindrel must still stay in before a voluntary switch (0: free). */
export function settleLeft(state: BattleState, ks: KindrelState): number {
  if (ks.enteredTurn === undefined) return 0;
  const served = state.turn - 1 - ks.enteredTurn;
  return Math.max(0, SWITCH_RULES.SETTLE_TURNS - served);
}

/** Voluntary switches the side has left this battle. */
export function switchesLeft(state: BattleState, side: 0 | 1): number {
  return Math.max(0, SWITCH_RULES.MAX_VOLUNTARY - state.sides[side].switches);
}

/** Why the Kindrel cannot be switched out by choice now, from the engine's state. */
export function switchBlock(state: BattleState, ks: KindrelState): SwitchBlock | null {
  if (!state.switchLimits) return null;
  if (switchesLeft(state, ks.side) <= 0) return { kind: 'cap', max: SWITCH_RULES.MAX_VOLUNTARY };
  const left = settleLeft(state, ks);
  return left > 0 ? { kind: 'settling', turns: left } : null;
}

export type SwitchBlock = { kind: 'cap'; max: number } | { kind: 'settling'; turns: number };

/** The same, from a side's view (no limit data in the view: nothing blocks). */
export function switchBlockFromView(view: SideView, slot: SlotIndex): SwitchBlock | null {
  const lim = view.own.switchLimit;
  if (!lim) return null;
  if (lim.left <= 0) return { kind: 'cap', max: lim.max };
  const turns = lim.settling[slot] ?? 0;
  return turns > 0 ? { kind: 'settling', turns } : null;
}
