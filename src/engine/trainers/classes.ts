/**
 * Trainer-class rules (trainers-competition draft §3.3): when a class may change, and what a
 * secondary class grants. A class changes how a player plays, never a Kindrel's stats.
 */
import type { CallId, ClassId } from '../../contracts/ids';
import type { EffectSpec } from '../../contracts/move';
import type { ChampionshipProgress, ClassModifier, TrainerClassDef } from '../../contracts/trainer';
import type { DigTable } from '../../contracts/world';

/**
 * Where the player is when asking to change class. In a championship, `battlesInStage` is
 * the number of battles already fought in the current stage.
 */
export type ClassSwitchMoment =
  | { kind: 'field' }
  | { kind: 'battle' }
  | { kind: 'championship'; stage: ChampionshipProgress['stage']; battlesInStage: number };

/** Endurance stages: consecutive battles, loadouts locked once the first battle starts (v0.10). */
export const ENDURANCE_STAGES: readonly ChampionshipProgress['stage'][] = Object.freeze([
  'council',
  'finalStage',
]);

/**
 * The class-switching rule, which follows the talent rule (draft §3.3, D7): allowed outside
 * battle, never inside one; in a championship, allowed between knockout rounds and after the
 * High Council (before the first final-stage battle), locked inside endurance stages.
 */
export function classSwitchAllowed(m: ClassSwitchMoment): boolean {
  switch (m.kind) {
    case 'field':
      return true;
    case 'battle':
      return false;
    case 'championship':
      if (!Number.isInteger(m.battlesInStage) || m.battlesInStage < 0)
        throw new RangeError(`battlesInStage must be a non-negative integer, got ${m.battlesInStage}`);
      return !ENDURANCE_STAGES.includes(m.stage) || m.battlesInStage === 0;
  }
}

/** A secondary class unlocks at this trainer rank (about after the second regional title). */
export const SECONDARY_CLASS_MIN_RANK = 3;

/** Effect parameters that scale a multiplier (halved towards 1). */
export const HALVED_MULTIPLIER_PARAMS: readonly string[] = Object.freeze(['mul']);
/** Effect parameters that are additive amounts (halved, rounded away from zero). */
export const HALVED_AMOUNT_PARAMS: readonly string[] = Object.freeze(['add', 'amount', 'turns', 'uses']);

/** Half of an integer, rounded away from zero, so a half-strength effect never vanishes. */
export function halfAmount(x: number): number {
  if (!Number.isInteger(x)) return x / 2;
  return Math.sign(x) * Math.ceil(Math.abs(x) / 2);
}

/** A multiplier at half strength: 0.8 → 0.9, 1.1 → 1.05 (to 4 decimals). */
export function halfMultiplier(mul: number): number {
  return Math.round((1 + (mul - 1) / 2) * 10_000) / 10_000;
}

/** An effect at half strength: multipliers and additive amounts halve, other parameters stay. */
export function halfStrengthEffect(spec: EffectSpec): EffectSpec {
  const out: Record<string, unknown> = { ...spec };
  for (const [k, v] of Object.entries(spec)) {
    if (typeof v !== 'number') continue;
    if (HALVED_MULTIPLIER_PARAMS.includes(k)) out[k] = halfMultiplier(v);
    else if (HALVED_AMOUNT_PARAMS.includes(k)) out[k] = halfAmount(v);
  }
  return out as EffectSpec;
}

/**
 * A passive at half strength (draft §3.3, "where it is numeric"). A count, such as the
 * Beastmaster's extra tier-4 allowance, halves rounded away from zero, so 1 stays 1.
 */
export function halfStrength(mod: ClassModifier): ClassModifier {
  if (mod.kind === 'extraTier4') return { kind: 'extraTier4', count: halfAmount(mod.count) };
  return { kind: 'effect', effects: mod.effects.map(halfStrengthEffect) };
}

export class ClassRuleError extends Error {
  override name = 'ClassRuleError';
}

/** What a secondary class grants: its passive at half strength and one of its enhanced Calls. */
export interface SecondaryGrant {
  classId: ClassId;
  passive: ClassModifier[];
  enhancedCall: CallId;
  callMods: EffectSpec[];
}

/** The secondary class's grant; throws when the rank is too low or the choice is not allowed. */
export function secondaryGrant(
  primary: ClassId,
  secondary: TrainerClassDef,
  call: CallId,
  trainerRank: number,
): SecondaryGrant {
  if (trainerRank < SECONDARY_CLASS_MIN_RANK)
    throw new ClassRuleError(`a secondary class needs trainer rank ${SECONDARY_CLASS_MIN_RANK}`);
  if (secondary.id === primary) throw new ClassRuleError('the secondary class must differ from the primary');
  if (!secondary.enhancedCalls.includes(call))
    throw new ClassRuleError(`${call} is not one of ${secondary.id}'s enhanced Calls`);
  return {
    classId: secondary.id,
    passive: secondary.passive.map(halfStrength),
    enhancedCall: call,
    callMods: structuredClone(secondary.callMods[call] ?? []),
  };
}

// ---- Capture (design document §22 v0.40: "trainer abilities and class specialization") ----

/**
 * The capture odds' class bonus by class id (track CLASS): the Naturalist's field perk is a
 * capture success bonus; the Artificer works with capture technology (§18 proposal). Other
 * classes add nothing. A secondary class adds half its bonus, like its passive.
 */
export const CLASS_CAPTURE_BONUS: Readonly<Record<string, number>> = Object.freeze({
  naturalist: 0.15,
  artificer: 0.1,
});

/** The class bonus for the capture odds: the primary's, plus half the secondary's. */
export function captureClassBonus(primary: ClassId | null, secondary: ClassId | null): number {
  const of = (id: ClassId | null) => (id ? (CLASS_CAPTURE_BONUS[id] ?? 0) : 0);
  return of(primary) + of(secondary) / 2;
}

/** Levels of capture capability each trainer rank above 1 adds. */
export const CAPTURE_LEVELS_PER_RANK = 5;

/**
 * The trainer's capture capability (§22: "creature level relative to trainer capture
 * capabilities"): the top of the current level band, plus `CAPTURE_LEVELS_PER_RANK` per rank
 * above 1. Wild Kindrels of the band are never penalised; one above it (an event or endgame
 * Kindrel met early) is, until the trainer's rank has grown.
 */
export function captureCapability(bandHi: number, trainerRank: number): number {
  if (!Number.isFinite(bandHi) || bandHi < 1)
    throw new RangeError(`band top must be at least 1, got ${bandHi}`);
  return Math.floor(bandHi) + CAPTURE_LEVELS_PER_RANK * Math.max(0, Math.floor(trainerRank) - 1);
}

// ---- Training (track CLASS: the Beastmaster's field perk) -----------------------------------

/** The share of the way to the next mastery rank a Beastmaster's coach drill adds. */
export const BEASTMASTER_TRAINING_SHARE = 0.25;

/** The drill bonus share: the Beastmaster's as primary, half of it as secondary, else 0. */
export function trainingBonusShare(primary: ClassId | null, secondary: ClassId | null): number {
  if (primary === 'beastmaster') return BEASTMASTER_TRAINING_SHARE;
  if (secondary === 'beastmaster') return BEASTMASTER_TRAINING_SHARE / 2;
  return 0;
}

// ---- Field perks (track CLASS) -------------------------------------------------------------

/**
 * The Combat Specialist's field perk, "the combo facility unlocks one tier earlier": at the
 * combo workshop, tier-3 (conditional and reactive) combos need no unlocking talent. A field
 * perk is the primary class's only (a secondary class grants its passive and one Call).
 */
export function comboTierEarly(primary: ClassId | null): boolean {
  return primary === 'combat-specialist';
}

/** The Tactician's field perk: scouting bracket opponents' leads (primary class only). */
export function scoutsBracket(primary: ClassId | null): boolean {
  return primary === 'tactician';
}

/** The Beastmaster's field perk applies to its tier-4 talent allowance (`extraTier4`). */
export function extraTier4Of(
  classes: ReadonlyMap<ClassId, { passive: readonly ClassModifier[] }>,
  primary: ClassId | null,
  secondary: ClassId | null,
): number {
  let n = 0;
  for (const [id, half] of [
    [primary, false],
    [secondary, true],
  ] as const) {
    if (!id) continue;
    for (const m of classes.get(id)?.passive ?? [])
      if (m.kind === 'extraTier4') n += half ? halfAmount(m.count) : m.count;
  }
  return n;
}

// ---- The Artificer's field perk (owner decision v0.68) -------------------------------------

/** Stores sell orbs this share cheaper to an Artificer (primary class). */
export const ARTIFICER_ORB_DISCOUNT = 0.15;
/** An Artificer's dig spots turn up catalysts this many times as often (weight multiplier). */
export const ARTIFICER_CATALYST_DIG_MUL = 1.5;

/**
 * The shop's price table for the player's primary class: an Artificer pays
 * `ARTIFICER_ORB_DISCOUNT` less for orbs (rounded to the nearest mark). Catalysts are not shop
 * goods, so only orbs change. Other classes: the table unchanged.
 */
export function classShopPrices(
  primary: ClassId | null,
  prices: Readonly<Record<string, number>>,
  isOrb: (id: string) => boolean,
): Readonly<Record<string, number>> {
  if (primary !== 'artificer') return prices;
  const out: Record<string, number> = { ...prices };
  for (const [id, p] of Object.entries(prices))
    if (isOrb(id)) out[id] = Math.max(1, Math.round(p * (1 - ARTIFICER_ORB_DISCOUNT)));
  return out;
}

/** A dig table for the player's primary class: an Artificer's catalyst weight × the bump. */
export function classDigTable(primary: ClassId | null, table: DigTable): DigTable {
  if (primary !== 'artificer') return table;
  return table.map((e) =>
    e.kind === 'catalyst' ? { ...e, weight: Math.round(e.weight * ARTIFICER_CATALYST_DIG_MUL) } : e,
  );
}
