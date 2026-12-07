/**
 * Stamina (combat draft §3.2; REVIEW C7, N2). A fixed pool per Kindrel, paid per action,
 * regenerated at the end of each turn, never reset by switching.
 */
import type { EquippedMove, MoveDef, StaminaTier } from '../../../contracts/move';
import {
  COMBO_COST_FACTOR,
  COMBO_COST_FLOOR,
  EXHAUSTED_RECOVER_AT,
  GUARD_ESCALATION,
  HEAL_ESCALATION,
  MIN_STAMINA_COST_MUL,
  REGEN_ACTIVE,
  REGEN_BENCHED,
  REGEN_REST,
  SIGNATURE_COMBO_COST,
  STAMINA_COST,
} from './constants';

/** The anti-stall counters a Kindrel carries through a battle. */
export interface StaminaCounters {
  /** Consecutive guard-tagged uses so far (reset by any other action or by leaving the field). */
  guardChain: number;
  /** Heal-tagged uses so far this battle. */
  healUses: number;
}

/** A tier's cost after mastery's multiplier (clamped to [0.8, 1]). */
export function tierCost(tier: StaminaTier, costMul = 1): number {
  const mul = Math.max(MIN_STAMINA_COST_MUL, Math.min(1, costMul));
  return Math.round(STAMINA_COST[tier] * mul);
}

/** What a move costs now: tier × mastery, plus guard and heal escalation. */
export function moveStaminaCost(move: MoveDef, equipped: EquippedMove, counters: StaminaCounters): number {
  let cost = tierCost(move.staminaTier, equipped.staminaCostMul ?? 1);
  if (move.tags.includes('guard')) cost += GUARD_ESCALATION * counters.guardChain;
  if (move.tags.includes('heal')) cost += HEAL_ESCALATION * counters.healUses;
  return cost;
}

/** A combo's cost from its components' costs (§3.2). */
export function comboStaminaCost(costA: number, costB: number, signature = false): number {
  if (signature) return SIGNATURE_COMBO_COST;
  return Math.max(COMBO_COST_FLOOR, Math.round(COMBO_COST_FACTOR * (costA + costB)));
}

/** Where a Kindrel was at the end of the turn, for regeneration. */
export type RegenCase = 'active' | 'rested' | 'switchedIn' | 'benched' | 'fainted';

export function regenAmount(c: RegenCase): number {
  switch (c) {
    case 'active':
      return REGEN_ACTIVE;
    case 'rested':
      return REGEN_REST;
    case 'benched':
      return REGEN_BENCHED;
    default:
      return 0;
  }
}

/** Whether an exhausted Kindrel recovers at this stamina. */
export function recoversFromExhaustion(stamina: number): boolean {
  return stamina >= EXHAUSTED_RECOVER_AT;
}
