/**
 * Capture odds (design document §22 v0.40; REVIEW.md P1). The orb's beam holds the
 * creature; whether the hold succeeds depends on the creature's health, stamina and
 * status, the form's natural resistance, the orb's quality and specialty, the trainer's
 * class, the creature's level against the trainer's capture capability, and how well the
 * trainer knows the form. Each factor is a multiplier, so the odds rise monotonically with
 * every favourable factor. One integer draw decides the result.
 */

import type { ContentDb } from '../../../contracts/content';
import type { ClassId, ItemId, KindrelUid, TrainerId } from '../../../contracts/ids';
import type { CaptureRecord, Kindrel } from '../../../contracts/kindrel';
import type { Rng } from '../../../contracts/rng';
import type { MajorStatusId } from '../../../contracts/statuses';
import type { WildEncounter } from '../../../contracts/world';
import { createKindrel } from '../kindrel/create';

/** Odds are whole parts per million. */
export const CAPTURE_ODDS_SCALE = 1_000_000;
/** Floor on the odds, so no attempt is hopeless (0.1%). */
export const CAPTURE_MIN_ODDS = 1_000;
/** At full HP the HP factor is 1 − this (a third); near 0 HP it approaches 1. */
export const CAPTURE_HP_WEIGHT = 2 / 3;
/** At full stamina the stamina factor is 1 − this; an exhausted creature resists less. */
export const CAPTURE_STAMINA_WEIGHT = 1 / 4;
/**
 * A creature at or below this share of its HP is easier to hold (track curve1: first-time
 * players threw orbs and failed; the low-HP reward is now clearer).
 */
export const CAPTURE_LOW_HP_SHARE = 0.25;
/** The multiplier at or below `CAPTURE_LOW_HP_SHARE`. */
export const CAPTURE_LOW_HP_MUL = 1.3;
/** Major-status multipliers: immobilising statuses help most. */
export const CAPTURE_STATUS_MUL: Readonly<Record<MajorStatusId, number>> = Object.freeze({
  sleep: 2,
  paralysis: 1.5,
  frostbite: 1.25,
  burn: 1.25,
  poison: 1.25,
  venom: 1.25,
});
/** Multiplier when the orb's specialty (environment, type or condition) fits the encounter. */
export const CAPTURE_SPECIALTY_MUL = 1.5;
/** Multiplier by knowledge of the form: unknown, seen before, caught before. */
export const CAPTURE_KNOWLEDGE_MUL = Object.freeze([1, 1.1, 1.2] as const);
/** Above the trainer's capability the odds fall with the square of the level ratio. */
export const CAPTURE_LEVEL_EXPONENT = 2;

export type CaptureKnowledge = 0 | 1 | 2;

/** Everything one capture attempt depends on. */
export interface CaptureFactors {
  /** The form's capture resistance, 1..100; higher is harder (`FormDef.captureResistance`). */
  resistance: number;
  hp: number;
  maxHp: number;
  stamina: number;
  staminaMax: number;
  status: MajorStatusId | null;
  /** The orb's quality multiplier, at least 1 for the basic orb. */
  orbQuality: number;
  /** True when the orb's specialty fits this encounter. */
  orbSpecialtyFits: boolean;
  /** The trainer's class bonus, a fraction at least 0 (e.g. 0.1 = +10%). */
  classBonus: number;
  foeLevel: number;
  /**
   * The highest level the trainer captures without a penalty. Supplied by trainer
   * progression (unowned in the plan, REVIEW.md P1); pass the level cap to disable it.
   */
  trainerCapability: number;
  knowledge: CaptureKnowledge;
}

function check(cond: boolean, what: string): void {
  if (!cond) throw new RangeError(`capture: ${what}`);
}

/** The odds of one attempt, in parts per million. */
export function captureOdds(f: CaptureFactors): number {
  check(f.resistance >= 1 && f.resistance <= 100, 'resistance must be in 1..100');
  check(f.maxHp > 0 && f.hp >= 0 && f.hp <= f.maxHp, 'hp must be in 0..maxHp');
  check(f.staminaMax > 0 && f.stamina >= 0 && f.stamina <= f.staminaMax, 'stamina must be in 0..staminaMax');
  check(f.orbQuality >= 1, 'orb quality must be at least 1');
  check(f.classBonus >= 0, 'class bonus must be at least 0');
  check(f.foeLevel >= 1 && f.trainerCapability >= 1, 'levels must be at least 1');
  const resistanceTerm = (101 - f.resistance) / 100;
  const hpTerm =
    (1 - CAPTURE_HP_WEIGHT * (f.hp / f.maxHp)) *
    (f.hp / f.maxHp <= CAPTURE_LOW_HP_SHARE ? CAPTURE_LOW_HP_MUL : 1);
  const staminaTerm = 1 - CAPTURE_STAMINA_WEIGHT * (f.stamina / f.staminaMax);
  const statusTerm = f.status === null ? 1 : CAPTURE_STATUS_MUL[f.status];
  const orbTerm = f.orbQuality * (f.orbSpecialtyFits ? CAPTURE_SPECIALTY_MUL : 1);
  const classTerm = 1 + f.classBonus;
  const levelTerm =
    f.foeLevel <= f.trainerCapability ? 1 : (f.trainerCapability / f.foeLevel) ** CAPTURE_LEVEL_EXPONENT;
  const knowledgeTerm = CAPTURE_KNOWLEDGE_MUL[f.knowledge];
  const p =
    resistanceTerm * hpTerm * staminaTerm * statusTerm * orbTerm * classTerm * levelTerm * knowledgeTerm;
  return Math.max(CAPTURE_MIN_ODDS, Math.min(CAPTURE_ODDS_SCALE, Math.floor(p * CAPTURE_ODDS_SCALE)));
}

export interface CaptureAttempt {
  captured: boolean;
  /** The odds used, in parts per million. */
  odds: number;
}

/** Resolves one attempt with exactly one draw (use a dedicated fork, e.g. `fork('capture')`). */
export function attemptCapture(f: CaptureFactors, rng: Rng): CaptureAttempt {
  const odds = captureOdds(f);
  return { captured: rng.chance(odds, CAPTURE_ODDS_SCALE), odds };
}

/** Who captured and when, for the capture record. */
export interface CaptureBy {
  uid: KindrelUid;
  orbId: ItemId;
  originalTrainer: TrainerId;
  classId?: ClassId;
  gameDay: number;
  /** Wall-clock milliseconds, passed in by the game layer. */
  realTime: number;
}

/** The capture record of a wild creature caught with a beam; its region is permanent (§3). */
export function beamCaptureRecord(e: WildEncounter, by: CaptureBy): CaptureRecord {
  const c: CaptureRecord = {
    method: 'beam',
    regionId: e.regionId,
    areaId: e.areaId,
    habitatId: e.habitatId,
    gameDay: by.gameDay,
    realTime: by.realTime,
    level: e.level,
    formId: e.formId,
    orbId: by.orbId,
    originalTrainer: by.originalTrainer,
  };
  if (by.classId !== undefined) c.classId = by.classId;
  return c;
}

/**
 * The new Kindrel after a successful capture: the encounter's form and level, zero EP and
 * zero expertise (v0.19, v0.22), full HP, its learnset known up to its level.
 */
export function capturedKindrel(e: WildEncounter, by: CaptureBy, db: Pick<ContentDb, 'forms'>): Kindrel {
  return createKindrel(
    { uid: by.uid, formId: e.formId, level: e.level, capture: beamCaptureRecord(e, by) },
    db,
  );
}
