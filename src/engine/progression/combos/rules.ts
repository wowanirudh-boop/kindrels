/**
 * Combo rules (design document §15 v0.33; creatures-progression draft §3.8; combat draft
 * §3.2, §3.9; REVIEW.md N3). Combat's numbers stand: cost max(50, round(0.8 × (A + B))),
 * each component at ×0.7 power, signature combos a flat 75.
 */
import type { ComboRole, ComboTier, LearnTier, MoveDef, PlayerCombo } from '../../../contracts/move';
import { comboStaminaCost, tierCost } from '../../battle/core/stamina';

/** Each component's power multiplier inside a combo (REVIEW N3). */
export const COMBO_POWER_MUL = 0.7;

/** Unordered role pairs that may be combined (design document §15). */
export const COMPATIBLE_ROLE_PAIRS: readonly (readonly [ComboRole, ComboRole])[] = Object.freeze([
  ['prep', 'attack'],
  ['defence', 'counter'],
  ['debuff', 'attack'],
  ['defence', 'heal'],
  ['control', 'attack'],
  ['element', 'element'],
  ['attack', 'attack'],
]);

export function rolesCompatible(a: ComboRole, b: ComboRole): boolean {
  return COMPATIBLE_ROLE_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** Basic (predefined) recipes use components of learn tier I–III only. */
export const BASIC_COMBO_MAX_LEARN_TIER: LearnTier = 3;

/** Mastery rank both components need, per combo tier. */
export const COMBO_MIN_COMPONENT_RANK: Readonly<Record<ComboTier, number>> = Object.freeze({
  1: 1,
  2: 3,
  3: 4,
  4: 5,
});

/** Talent effect kinds that unlock tier 3 and tier 4 combos (owned by the talent track). */
export const COMBO_REACTIVE_TALENT_KIND = 'comboReactive';
export const COMBO_SIGNATURE_TALENT_KIND = 'comboSignature';
/** The talent tier of a capstone, which a signature combo needs. */
export const CAPSTONE_TALENT_TIER = 5;
/** Signature combos a Kindrel may own at a time. */
export const MAX_SIGNATURE_COMBOS = 1;

/** Longest player-given combo name. */
export const COMBO_NAME_MAX = 20;

/** A combo's stamina cost from its components' tiers (mastery's cost multiplier not included). */
export function comboCost(a: MoveDef, b: MoveDef, tier: ComboTier): number {
  return comboStaminaCost(tierCost(a.staminaTier), tierCost(b.staminaTier), tier === 4);
}

/** The id a created combo gets; unique per Kindrel (one combo per tier and ordered pair). */
export function playerComboId(tier: ComboTier, a: string, b: string): PlayerCombo['comboId'] {
  return `c${tier}-${a}-${b}` as PlayerCombo['comboId'];
}
