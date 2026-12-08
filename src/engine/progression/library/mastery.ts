/**
 * Move mastery (design document §14 v0.32; creatures-progression draft §3.7).
 *
 * Points per meaningful use depend on r, the foe's level divided by the user's: min(1.5, r)
 * from r = 0.75 up, r⁴ below (negligible against much weaker foes). Ranks are derived from
 * points and never stored (C6): 8 / 20 / 36 / 56 / 80 cumulative points for ranks 1–5, so
 * about 80 equal-level uses reach rank 5. Training reaches rank 2 at most without battle use.
 */
import type { VariantId } from '../../../contracts/ids';
import type { EquippedMove, LibraryEntry, MasteryTrack, MoveDef, MoveVariant } from '../../../contracts/move';
import { MIN_STAMINA_COST_MUL } from '../../battle/core/constants';

/** Cumulative points needed for ranks 1..5. */
export const MASTERY_RANK_POINTS = Object.freeze([8, 20, 36, 56, 80] as const);
export const MAX_MASTERY_RANK = 5;
export type MasteryRank = 0 | 1 | 2 | 3 | 4 | 5;

/** From this level ratio up, a use earns min(MASTERY_MAX_PER_USE, r) points. */
export const MASTERY_FULL_RATIO = 0.75;
export const MASTERY_MAX_PER_USE = 1.5;
/** Below the full ratio a use earns r^MASTERY_WEAK_EXPONENT. */
export const MASTERY_WEAK_EXPONENT = 4;
/** Mastery points are stored to hundredths (r = 0.5 gives 0.0625, stored as 0.06). */
export const MASTERY_STEPS_PER_POINT = 100;
/**
 * Kept for old callers: the flat rate combos earned before track gap-combos v2. Combos now earn
 * like moves (`comboMasteryPoints`).
 */
export const COMBO_MASTERY_PER_USE = 1;

/**
 * Combo mastery (track gap-combos v2; provisional integrator ruling, mirroring GDD v0.32 for
 * moves): a combo earns `masteryPerUse(r)` per use, r the level ratio of the foes its user faced
 * (negligible against much weaker foes); its rank uses `MASTERY_RANK_POINTS`; each rank lowers
 * its stamina cost by the stamina track's step (−4% a rank, −20% at rank 5), never below combat's
 * floor. Combos have no variants and no power or accuracy track: their brake is stamina.
 */
export const COMBO_MASTERY_STAMINA_PER_RANK = 0.04;

/** Points `uses` combo uses earn at level ratio r (foe level / user level). */
export function comboMasteryPoints(uses: number, r: number): number {
  return uses * masteryPerUse(r);
}

/** The combo's stamina cost multiplier at its mastery points (1 at rank 0). */
export function comboMasteryCostMul(points: number): number {
  return Math.max(MIN_STAMINA_COST_MUL, 1 - COMBO_MASTERY_STAMINA_PER_RANK * masteryRank(points));
}

/** Training facilities raise mastery up to this rank without battle use. */
export const TRAINING_MAX_RANK: MasteryRank = 2;
/** The rank that unlocks choosing a variant, and the rank that improves the chosen one. */
export const VARIANT_UNLOCK_RANK: MasteryRank = 3;
export const VARIANT_IMPROVE_RANK: MasteryRank = 5;
/** At rank 5 the chosen variant's change from neutral is scaled by this factor. */
export const VARIANT_IMPROVED_SCALE = 1.5;

/**
 * What each rank adds along the move's mastery track (combat applies the result through
 * `EquippedMove`). The `effect` track has no numeric bonus here: combat reads the rank-5
 * variant's effects by id.
 */
export const MASTERY_TRACK_PER_RANK = Object.freeze({
  /** Power multiplier added per rank (+10% at rank 5). */
  power: 0.02,
  /** Accuracy points added per rank (+10 at rank 5). */
  accuracy: 2,
  /** Stamina cost multiplier removed per rank (−20% at rank 5, combat's floor). */
  stamina: 0.04,
});

/** Mastery points for one meaningful use at level ratio r = foe level / user level (unrounded). */
export function masteryPerUse(r: number): number {
  if (!(r >= 0)) throw new RangeError(`level ratio must be a non-negative number, got ${r}`);
  if (r >= MASTERY_FULL_RATIO) return Math.min(MASTERY_MAX_PER_USE, r);
  return r ** MASTERY_WEAK_EXPONENT;
}

/** Points rounded to the stored precision (hundredths). */
export function roundMastery(points: number): number {
  return Math.round(points * MASTERY_STEPS_PER_POINT) / MASTERY_STEPS_PER_POINT;
}

/** The rank reached with these points. */
export function masteryRank(points: number): MasteryRank {
  let rank = 0;
  for (const t of MASTERY_RANK_POINTS) if (points >= t) rank++;
  return rank as MasteryRank;
}

/** Points needed to reach a rank (0 for rank 0). */
export function pointsForRank(rank: MasteryRank): number {
  return rank === 0 ? 0 : (MASTERY_RANK_POINTS[rank - 1] as number);
}

/** A library entry after one meaningful use at level ratio r. */
export function recordMasteryUse<E extends { masteryPts: number }>(entry: E, r: number): E {
  return { ...entry, masteryPts: roundMastery(entry.masteryPts + masteryPerUse(r)) };
}

/**
 * A library entry after training worth `points`: never past the rank-2 threshold, and never
 * lowers points earned in battle.
 */
export function applyTraining<E extends { masteryPts: number }>(entry: E, points: number): E {
  const cap = pointsForRank(TRAINING_MAX_RANK);
  if (points <= 0 || entry.masteryPts >= cap) return entry;
  return { ...entry, masteryPts: roundMastery(Math.min(cap, entry.masteryPts + points)) };
}

/** Why a variant choice is refused, or null when it is allowed. */
export function variantChoiceProblem(
  entry: LibraryEntry,
  move: MoveDef,
  variantId: string | null,
): string | null {
  if (variantId === null) return null;
  if (masteryRank(entry.masteryPts) < VARIANT_UNLOCK_RANK)
    return `${move.name} needs mastery rank ${VARIANT_UNLOCK_RANK} before a variant can be chosen`;
  if (!move.variants.some((v) => v.id === variantId)) return `${move.name} has no variant "${variantId}"`;
  return null;
}

/** The entry with a variant chosen (or cleared with null); throws when refused. */
export function chooseVariant(entry: LibraryEntry, move: MoveDef, variantId: VariantId | null): LibraryEntry {
  const problem = variantChoiceProblem(entry, move, variantId);
  if (problem) throw new RangeError(problem);
  const { variantId: _old, ...rest } = entry;
  return variantId === null ? rest : { ...rest, variantId };
}

function scaled(value: number | undefined, neutral: number, scale: number): number {
  return value === undefined ? neutral : neutral + (value - neutral) * scale;
}

function trackBonus(track: MasteryTrack, rank: number): { power: number; accuracy: number; stamina: number } {
  return {
    power: track === 'power' ? MASTERY_TRACK_PER_RANK.power * rank : 0,
    accuracy: track === 'accuracy' ? MASTERY_TRACK_PER_RANK.accuracy * rank : 0,
    stamina: track === 'stamina' ? MASTERY_TRACK_PER_RANK.stamina * rank : 0,
  };
}

/**
 * The move as the battle sees it: the mastery track's rank bonus plus the chosen variant
 * (improved at rank 5). Variants never stack: only the chosen one applies, and only from
 * rank 3. The stamina multiplier never goes below combat's floor.
 */
export function toEquippedMove(entry: LibraryEntry, move: MoveDef): EquippedMove {
  const rank = masteryRank(entry.masteryPts);
  const bonus = trackBonus(move.masteryTrack, rank);
  const variant: MoveVariant | undefined =
    rank >= VARIANT_UNLOCK_RANK && entry.variantId !== undefined
      ? move.variants.find((v) => v.id === entry.variantId)
      : undefined;
  const scale = rank >= VARIANT_IMPROVE_RANK ? VARIANT_IMPROVED_SCALE : 1;
  const powerMul = scaled(variant?.powerMul, 1, scale) * (1 + bonus.power);
  const accuracyAdd = scaled(variant?.accuracyAdd, 0, scale) + bonus.accuracy;
  const staminaCostMul = Math.max(
    MIN_STAMINA_COST_MUL,
    scaled(variant?.staminaCostMul, 1, scale) * (1 - bonus.stamina),
  );
  const out: EquippedMove = { moveId: move.id };
  if (variant) out.variantId = variant.id;
  if (powerMul !== 1) out.powerMul = powerMul;
  if (accuracyAdd !== 0 && move.accuracy !== null) out.accuracyAdd = accuracyAdd;
  if (staminaCostMul !== 1) out.staminaCostMul = staminaCostMul;
  return out;
}
