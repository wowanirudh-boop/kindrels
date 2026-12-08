/**
 * What is derived from the accomplishment ledger: trainer rank and class mastery
 * (trainers-competition draft §3.3; design document §19). The ledger types are the
 * contract's (`src/contracts/trainer.ts`). Ranks are derived on demand and never stored;
 * there are no separate currencies.
 */
import { type ClassId, CONTENT_ID_PATTERN, isRegionId } from '../../contracts/ids';
import {
  ACCOMPLISHMENT_KINDS,
  type Accomplishment,
  type AccomplishmentKind,
  type AccomplishmentLedger,
  type AccomplishmentRule,
  type TrainerClassDef,
} from '../../contracts/trainer';

const ACCOMPLISHMENT_KIND_SET: ReadonlySet<string> = new Set(ACCOMPLISHMENT_KINDS);

/** Moved to the contracts (track I2); re-exported for existing callers. */
export {
  ACCOMPLISHMENT_KINDS,
  type Accomplishment,
  type AccomplishmentKind,
  type AccomplishmentLedger,
  type AccomplishmentRule,
} from '../../contracts/trainer';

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
  // Evolution is voluntary and once per stage, so it cannot be farmed (track CLASS).
  evolution: 1,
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
 * The default class-relevant accomplishments, by class id (draft §3.3 examples: a Tactician
 * winning a hall after 10 or more Withdraws; a Naturalist discovering hidden habitats). A
 * class's own `TrainerClassDef.masteryRules` replace them (`masteryRulesOf`); a class with
 * neither earns no mastery past rank 1.
 */
export const CLASS_MASTERY_RULES: Readonly<Record<string, readonly AccomplishmentRule[]>> = Object.freeze({
  tactician: [
    rule('hallWin', 5, { min: { withdraws: 10 } }),
    rule('upsetWin', 2),
    rule('battleWin', 1, { min: { withdraws: 3 } }),
  ],
  beastmaster: [
    rule('trainingSession', 1),
    rule('evolution', 2),
    rule('hallWin', 4, { min: { rallies: 3 } }),
  ],
  'combat-specialist': [rule('comboCreated', 2), rule('hallWin', 4, { min: { combos: 5 } })],
  naturalist: [rule('habitatDiscovered', 2), rule('capture', 1, { min: { hiddenHabitat: 1 } })],
  // Owner decision v0.68: no crafting; the Artificer's capture technology earns mastery instead.
  artificer: [rule('capture', 1), rule('hallWin', 4, { min: { disrupts: 3 } })],
  warden: [rule('hallWin', 5, { max: { fainted: 0 } }), rule('battleWin', 1, { min: { braces: 3 } })],
});

/** A class's mastery rules: its own `masteryRules`, else the defaults for its id, else none. */
export function masteryRulesOf(
  cls: Pick<TrainerClassDef, 'id' | 'masteryRules'>,
): readonly AccomplishmentRule[] {
  return cls.masteryRules ?? CLASS_MASTERY_RULES[cls.id] ?? [];
}

/** A new, empty ledger. */
export function emptyLedger(): AccomplishmentLedger {
  return { entries: [] };
}

/** The ledger with one more entry (append-only; the input is not changed). */
export function recordAccomplishment(ledger: AccomplishmentLedger, e: Accomplishment): AccomplishmentLedger {
  return { entries: [...ledger.entries, e] };
}

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

function isStats(x: unknown): boolean {
  return isRecord(x) && Object.values(x).every((v) => typeof v === 'number' && Number.isFinite(v));
}

/** A structural check of one entry (the save slice's validator). */
export function isAccomplishment(x: unknown): x is Accomplishment {
  if (!isRecord(x)) return false;
  if (!(ACCOMPLISHMENT_KIND_SET as ReadonlySet<unknown>).has(x.kind)) return false;
  if (!Number.isSafeInteger(x.gameDay) || (x.gameDay as number) < 0) return false;
  if (
    x.regionId !== undefined &&
    !(x.regionId === 'world' || (typeof x.regionId === 'string' && isRegionId(x.regionId)))
  )
    return false;
  if (x.classId !== undefined && !(typeof x.classId === 'string' && CONTENT_ID_PATTERN.test(x.classId)))
    return false;
  return x.stats === undefined || isStats(x.stats);
}

export function isAccomplishmentLedger(x: unknown): x is AccomplishmentLedger {
  return isRecord(x) && Array.isArray(x.entries) && x.entries.every(isAccomplishment);
}
