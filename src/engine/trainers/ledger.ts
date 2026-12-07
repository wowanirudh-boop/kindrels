/**
 * The accomplishment ledger and what is derived from it: trainer rank and class mastery
 * (trainers-competition draft §3.3; design document §19). No contract holds the ledger yet:
 * these types are local until the integrator moves them into `src/contracts/`. Ranks are
 * derived on demand and never stored; there are no separate currencies.
 */
import type { ClassId, RegionId } from '../../contracts/ids';

export const ACCOMPLISHMENT_KINDS = [
  /** Any won trainer battle. */
  'battleWin',
  /** A win over a stronger opponent (higher-level team or higher AI tier). */
  'upsetWin',
  'hallWin',
  'championshipTitle',
  /** A top-three championship finish without the title. */
  'championshipPlacing',
  'habitatDiscovered',
  'capture',
  'comboCreated',
  'itemCrafted',
  /** A session at a training facility. */
  'trainingSession',
] as const;
export type AccomplishmentKind = (typeof ACCOMPLISHMENT_KINDS)[number];

/** One ledger entry. `classId` is the class active when it was earned. */
export interface Accomplishment {
  readonly kind: AccomplishmentKind;
  readonly gameDay: number;
  readonly regionId?: RegionId | 'world';
  readonly classId?: ClassId;
  /** Facts about the deed, e.g. `{ withdraws: 12, fainted: 0 }` for a hall win. */
  readonly stats?: Readonly<Record<string, number>>;
}

/** Append-only; the save slice wraps it. */
export interface AccomplishmentLedger {
  readonly entries: readonly Accomplishment[];
}

/** A class-mastery rule: entries of `kind` whose stats meet every bound earn `points`. */
export interface AccomplishmentRule {
  readonly kind: AccomplishmentKind;
  readonly min?: Readonly<Record<string, number>>;
  readonly max?: Readonly<Record<string, number>>;
  readonly points: number;
}

export function ruleMatches(rule: AccomplishmentRule, e: Accomplishment): boolean {
  if (rule.kind !== e.kind) return false;
  for (const [k, v] of Object.entries(rule.min ?? {})) if ((e.stats?.[k] ?? 0) < v) return false;
  for (const [k, v] of Object.entries(rule.max ?? {})) if ((e.stats?.[k] ?? 0) > v) return false;
  return true;
}

/** Trainer-rank weights: halls, championships, discoveries and wins over stronger opponents. */
export const TRAINER_RANK_WEIGHTS: Readonly<Record<AccomplishmentKind, number>> = Object.freeze({
  battleWin: 0,
  upsetWin: 2,
  hallWin: 3,
  championshipTitle: 12,
  championshipPlacing: 4,
  habitatDiscovered: 1,
  capture: 0,
  comboCreated: 0,
  itemCrafted: 0,
  trainingSession: 0,
});

/**
 * Points needed for trainer ranks 1..10 (index = rank − 1). Six halls and a title give 30, so
 * two cleared regions reach rank 3 (the secondary class, "about after the second title").
 */
export const TRAINER_RANK_THRESHOLDS: readonly number[] = Object.freeze([
  0, 25, 60, 110, 180, 270, 380, 510, 660, 830,
]);

export function trainerRankPoints(ledger: AccomplishmentLedger): number {
  let p = 0;
  for (const e of ledger.entries) p += TRAINER_RANK_WEIGHTS[e.kind];
  return p;
}

function rankFrom(points: number, thresholds: readonly number[]): number {
  let rank = 0;
  for (const t of thresholds) if (points >= t) rank++;
  return Math.max(1, rank);
}

export function trainerRank(ledger: AccomplishmentLedger): number {
  return rankFrom(trainerRankPoints(ledger), TRAINER_RANK_THRESHOLDS);
}

/** Class mastery runs 1–5. */
export const MAX_CLASS_MASTERY = 5;
/** Mastery points for ranks 1..5 (rank 1 on taking the class). */
export const CLASS_MASTERY_THRESHOLDS: readonly number[] = Object.freeze([0, 5, 15, 30, 50]);

/**
 * Mastery points of a class: entries earned with that class active, each scored by the best
 * rule it meets (one deed never counts twice). Kept when switching, since it is derived.
 */
export function classMasteryPoints(
  ledger: AccomplishmentLedger,
  classId: ClassId,
  rules: readonly AccomplishmentRule[],
): number {
  let p = 0;
  for (const e of ledger.entries) {
    if (e.classId !== classId) continue;
    let best = 0;
    for (const r of rules) if (r.points > best && ruleMatches(r, e)) best = r.points;
    p += best;
  }
  return p;
}

export function classMastery(
  ledger: AccomplishmentLedger,
  classId: ClassId,
  rules: readonly AccomplishmentRule[],
): number {
  return rankFrom(classMasteryPoints(ledger, classId, rules), CLASS_MASTERY_THRESHOLDS);
}

const rule = (
  kind: AccomplishmentKind,
  points: number,
  bounds: { min?: Record<string, number>; max?: Record<string, number> } = {},
): AccomplishmentRule => Object.freeze({ kind, points, ...bounds });

/**
 * Class-relevant accomplishments, by class id (draft §3.3 examples: a Tactician winning a hall
 * after 10 or more Withdraws; a Naturalist discovering hidden habitats). Kept here, not on
 * `TrainerClassDef`, until the contract gains `masteryRules`; a class without rules earns no
 * mastery past rank 1.
 */
export const CLASS_MASTERY_RULES: Readonly<Record<string, readonly AccomplishmentRule[]>> = Object.freeze({
  tactician: [
    rule('hallWin', 5, { min: { withdraws: 10 } }),
    rule('upsetWin', 2),
    rule('battleWin', 1, { min: { withdraws: 3 } }),
  ],
  beastmaster: [rule('trainingSession', 1), rule('hallWin', 4, { min: { rallies: 3 } })],
  'combat-specialist': [rule('comboCreated', 2), rule('hallWin', 4, { min: { combos: 5 } })],
  naturalist: [rule('habitatDiscovered', 2), rule('capture', 1, { min: { hiddenHabitat: 1 } })],
  artificer: [rule('itemCrafted', 1), rule('hallWin', 4, { min: { disrupts: 3 } })],
  warden: [rule('hallWin', 5, { max: { fainted: 0 } }), rule('battleWin', 1, { min: { braces: 3 } })],
});
