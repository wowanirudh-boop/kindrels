/**
 * Evolution points (design document §12 v0.21–v0.24, v0.51; creatures-progression draft
 * §3.5; REVIEW.md N7).
 *
 * EP never comes from time, storage or idling (v0.51). Battle EP goes to active
 * participants only: base(kind) × f(r) × (lost ? 0.5 : 1), with r the strongest foe's level
 * over the Kindrel's own and f(r) = 0 below 0.6, else min(1.5, r). Exploration EP goes to
 * every party Kindrel from world events. EP is kept to tenths; a capture starts at 0 (v0.22).
 */
import type { BattleKind } from '../../../contracts/battle';
import type { AreaId } from '../../../contracts/ids';
import type { WorldEvents } from '../../../contracts/world';

/** Battle EP before the level ratio, per battle kind. */
export const BATTLE_EP_BASE: Readonly<Record<BattleKind, number>> = Object.freeze({
  wild: 2,
  trainer: 4,
  hall: 10,
  championship: 10,
  rival: 10,
  story: 10,
  boss: 10,
  /** Assumed: endgame facility battles count as trainer battles. */
  facility: 4,
});
/** Below this ratio a battle gives no EP. */
export const EP_MIN_RATIO = 0.6;
/** The ratio factor is capped here. */
export const EP_MAX_RATIO_FACTOR = 1.5;
/** A participant on the losing side earns this share. */
export const EP_LOSS_FACTOR = 0.5;
/** EP is kept to tenths. */
export const EP_STEPS_PER_POINT = 10;

/** Typical thresholds per edge, for content authors (per-edge values live in `EvolutionEdge.ep`). */
export const TYPICAL_EP_STAGE_1_TO_2 = 100;
/** REVIEW.md N7: about 450, so the starter's third stage falls after region 1. */
export const TYPICAL_EP_STAGE_2_TO_3 = 450;

/** Exploration EP (draft §3.5). */
export const EXPLORATION_EP = Object.freeze({
  /** 1 EP per this many steps walked. */
  stepsPerEp: 300,
  /** Walking EP per Area per region visit. */
  walkCapPerArea: 10,
  firstAreaVisit: 4,
  hiddenHabitat: 12,
  firstDig: 2,
  newForm: 1,
});

/** Rounds EP to tenths. */
export function roundEp(ep: number): number {
  return Math.round(ep * EP_STEPS_PER_POINT) / EP_STEPS_PER_POINT;
}

/** Adds EP, keeping tenths exact. */
export function addEp(ep: number, gain: number): number {
  return roundEp(ep + gain);
}

/** f(r), the level-ratio factor of battle EP. */
export function epRatioFactor(ratio: number): number {
  if (!(ratio >= 0)) throw new RangeError(`level ratio must be a non-negative number, got ${ratio}`);
  return ratio < EP_MIN_RATIO ? 0 : Math.min(EP_MAX_RATIO_FACTOR, ratio);
}

/** Battle EP for one active participant. */
export function battleEp(
  kind: BattleKind,
  strongestFoeLevel: number,
  ownLevel: number,
  lost: boolean,
): number {
  const r = strongestFoeLevel / ownLevel;
  return roundEp(BATTLE_EP_BASE[kind] * epRatioFactor(r) * (lost ? EP_LOSS_FACTOR : 1));
}

/**
 * Walking EP for one region visit. The world keeps one tracker per visit and resets it on
 * entering a region; walking back and forth past the per-Area cap earns nothing more.
 */
export interface WalkTracker {
  /** Steps not yet converted to EP, per Area. */
  carry: Partial<Record<AreaId, number>>;
  /** EP already given for walking, per Area. */
  given: Partial<Record<AreaId, number>>;
}

export function newWalkTracker(): WalkTracker {
  return { carry: {}, given: {} };
}

/** EP for one step event, with the updated tracker. */
export function stepEp(tracker: WalkTracker, e: WorldEvents['step']): { ep: number; tracker: WalkTracker } {
  if (!(e.distance >= 0)) throw new RangeError('step distance must be non-negative');
  const given = tracker.given[e.areaId] ?? 0;
  const steps = (tracker.carry[e.areaId] ?? 0) + e.distance;
  const earned = Math.min(
    EXPLORATION_EP.walkCapPerArea - given,
    Math.floor(steps / EXPLORATION_EP.stepsPerEp),
  );
  const ep = Math.max(0, earned);
  return {
    ep,
    tracker: {
      carry: { ...tracker.carry, [e.areaId]: steps - ep * EXPLORATION_EP.stepsPerEp },
      given: { ...tracker.given, [e.areaId]: given + ep },
    },
  };
}

/**
 * EP for a discovery. The world sends only first discoveries; a hidden Habitat is a
 * 'habitat' discovery. Climates give none.
 */
export function discoveryEp(e: WorldEvents['discover']): number {
  switch (e.kind) {
    case 'area':
      return EXPLORATION_EP.firstAreaVisit;
    case 'habitat':
      return EXPLORATION_EP.hiddenHabitat;
    case 'dig':
      return EXPLORATION_EP.firstDig;
    default:
      return 0;
  }
}

/** EP for newly seen forms (one each). */
export function newFormsEp(count: number): number {
  return Math.max(0, count) * EXPLORATION_EP.newForm;
}
