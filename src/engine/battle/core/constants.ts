/**
 * The core's numbers (combat draft §3.2, §3.3; DECISIONS.md; REVIEW.md N1, N2). Every
 * tunable value is a named constant here so balance work touches one file.
 */
import type { StaminaTier } from '../../../contracts/move';

/** The stamina pool of every Kindrel (REVIEW C7); talents may move it by at most ±20. */
export const STAMINA_POOL = 100;
export const STAMINA_POOL_TALENT_RANGE = 20;

/** Stamina cost per move tier (§3.2). */
export const STAMINA_COST: Readonly<Record<StaminaTier, number>> = Object.freeze({
  basic: 10,
  defensive: 15,
  advanced: 25,
  powerful: 40,
});

/** Combo costs (§3.2): max(floor, round(factor × (a + b))); signature combos are flat. */
export const COMBO_COST_FLOOR = 50;
export const COMBO_COST_FACTOR = 0.8;
export const SIGNATURE_COMBO_COST = 75;

/** Mastery can cut a move's cost by at most 20% (the variant's `staminaCostMul`). */
export const MIN_STAMINA_COST_MUL = 0.8;

/** End-of-turn regeneration (§3.2). A Kindrel that switched in this turn gets none. */
export const REGEN_ACTIVE = 10;
export const REGEN_BENCHED = 5;
export const REGEN_REST = 40;

/** Exhausted: stamina hit 0 after paying a cost; Speed ×0.75 until stamina is back to 30. */
export const EXHAUSTED_SPEED_MUL = 0.75;
export const EXHAUSTED_RECOVER_AT = 30;

/** Anti-stall escalation (§3.2): extra cost per consecutive guard use, per heal use. */
export const GUARD_ESCALATION = 15;
export const HEAL_ESCALATION = 10;

/** Strain, the fallback action (§3.2): typeless, physical, never misses, costs nothing. */
export const STRAIN_POWER = 40;
/** Strain recoil as a fraction of max HP (1/8), at least 1. */
export const STRAIN_RECOIL_DIVISOR = 8;

/** Damage (§3.3, REVIEW N1): levelFactor = E(L) / LEVEL_FACTOR_DIVISOR. */
export const LEVEL_FACTOR_DIVISOR = 3;
export const DAMAGE_BASE_DIVISOR = 50;
export const DAMAGE_BASE_ADD = 2;
export const STAB_MUL = 1.5;
export const CRIT_MUL = 1.5;
/** The damage roll is an integer in [ROLL_MIN, ROLL_MAX], divided by 100. */
export const ROLL_MIN = 85;
export const ROLL_MAX = 100;
/** Burn halves physical damage; frostbite halves special damage. */
export const BURN_FROSTBITE_MUL = 0.5;
/** Paralysis halves Speed. */
export const PARALYSIS_SPEED_MUL = 0.5;
export const STAGE_LIMIT = 6;

/**
 * Critical-hit chance per crit stage, as [num, den]. Stage 0 is 1 in 24, the genre's
 * modern rate; crit stages come from hooks (T7).
 */
export const CRIT_CHANCE: readonly (readonly [number, number])[] = [
  [1, 24],
  [1, 8],
  [1, 2],
  [1, 1],
];

/** Default turn limit when a setup's rules give none (D10). */
export const DEFAULT_TURN_LIMIT = 150;
