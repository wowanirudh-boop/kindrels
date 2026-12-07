/**
 * Combo rules (design document §15 v0.33; owner answer M1b, 2026-12-07, which replaces the
 * v0.33 "reduced component effectiveness"). A combo is one action in which both moves resolve
 * at full power; its stamina cost is the sum of both moves' costs.
 *
 * Allowed pairs (the owner's moderate set):
 * - a support or status move with any attack (the support move resolves first);
 * - two attacks only when they share a type or a compatibility tag, and at most one of them
 *   is a powerful-tier move (they resolve in recipe order);
 * - never two support moves, never the same move twice.
 */
import type {
  ComboTier,
  LearnTier,
  MoveDef,
  MoveTag,
  PlayerCombo,
  StaminaTier,
} from '../../../contracts/move';
import { comboStaminaCost, tierCost } from '../../battle/core/stamina';

/**
 * Move tags that let two attacks of different types pair up (minor decision, T13c). Style
 * tags only: `contact` lets a quick strike lead a heavy elemental blow (the owner's example);
 * rules hooks (`guard`, `heal`, `interrupt`, `charge`, `priority`, field and hazard tags) do not.
 */
export const COMBO_COMPATIBILITY_TAGS: readonly MoveTag[] = Object.freeze([
  'contact',
  'sound',
  'beam',
  'bite',
  'drain',
  'recoil',
  'powder',
]);

/** The stamina tier that counts as a "powerful" move for the pairing limit. */
export const COMBO_POWERFUL_TIER: StaminaTier = 'powerful';
/** Powerful-tier attacks a combo of two attacks may hold. */
export const COMBO_MAX_POWERFUL_ATTACKS = 1;

/** A support or status move (it resolves before the attack it is paired with). */
export function isSupportMove(m: Pick<MoveDef, 'category'>): boolean {
  return m.category === 'status';
}

/** Why two moves cannot form a combo, or null when the pair is allowed. */
export function comboPairProblem(a: MoveDef, b: MoveDef): string | null {
  if (a.id === b.id) return 'A combo needs two different moves.';
  const sa = isSupportMove(a);
  const sb = isSupportMove(b);
  if (sa && sb) return `${a.name} and ${b.name} are both support moves; one must be an attack.`;
  if (sa || sb) return null;
  const powerful = [a, b].filter((m) => m.staminaTier === COMBO_POWERFUL_TIER).length;
  if (powerful > COMBO_MAX_POWERFUL_ATTACKS) return `${a.name} and ${b.name} are both powerful moves.`;
  if (a.type === b.type) return null;
  if (a.tags.some((t) => COMBO_COMPATIBILITY_TAGS.includes(t) && b.tags.includes(t))) return null;
  return `${a.name} and ${b.name} share no type or combo tag.`;
}

/** The order the components resolve in: a support move first, otherwise recipe order. */
export function comboOrder<T extends Pick<MoveDef, 'category'>>(a: T, b: T): [T, T] {
  return isSupportMove(b) && !isSupportMove(a) ? [b, a] : [a, b];
}

/** Basic (predefined) recipes use components of learn tier I–III only. */
export const BASIC_COMBO_MAX_LEARN_TIER: LearnTier = 3;

/** Mastery rank both components need, per combo tier, to create or equip the combo. */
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

/** A combo's stamina cost from its components' tiers: the sum (mastery not included). */
export function comboCost(a: MoveDef, b: MoveDef): number {
  return comboStaminaCost(tierCost(a.staminaTier), tierCost(b.staminaTier));
}

/** The id a created combo gets; unique per Kindrel (one combo per tier and ordered pair). */
export function playerComboId(tier: ComboTier, a: string, b: string): PlayerCombo['comboId'] {
  return `c${tier}-${a}-${b}` as PlayerCombo['comboId'];
}
