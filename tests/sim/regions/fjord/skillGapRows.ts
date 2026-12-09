/**
 * The Fjord Isles' leaders against the owner's skill targets (track LEADERS-fjord; owner decision
 * 2026-12-09 "1+2", hall masters field 3, 3, 6, 6, 8, 8 per GDD v0.72), with LEADERS-CORE's harness and the
 * integrator's convention (party of 8; k = 3; 30 battles per row; seed 20261209):
 * - tier 4 with a counter-picked team (`master@counter`) wins at least 70% (80% at hall 1);
 * - the masher with a random team wins at most 25% (50% at hall 1);
 * - hall masters keep curve1's band for the curve's expert (tier 3, a random party of 8): ≥ 87%.
 *
 * Rows that miss are pinned with `it.fails` (planning/leaders-fjord/STATUS.md has the rates). When a
 * row starts to pass, vitest fails its `it.fails`: move the id to the meeting list.
 */
import {
  FJORD_CHAMPION,
  FJORD_HALLS,
  FJORD_TRAINERS_BY_ID,
} from '../../../../content/regions/fjord/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { SKILL_GAP_TARGETS, SKILL_GAP_TARGETS_HALL1 } from '../../balance/skillGap';
import { FJORD_K } from './skillGap';

export const RUNS = 30;
export const SEED = 20261209;
export const K = FJORD_K;
export const CURVE_EXPERT_MIN = 0.87;

export const HALL_MASTERS = FJORD_HALLS.map((h) => h.hallMasterId as string);
export const LEADERS = [...HALL_MASTERS, 'fjord-front-hale', FJORD_CHAMPION.id as string];
export const def = (id: string) => FJORD_TRAINERS_BY_ID.get(id as never) as TrainerDef;
export const targets = (id: string) => (id === HALL_MASTERS[0] ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS);

/** Rows that miss today (30 battles, rates in STATUS.md). */
export const MISSES = {
  masterAtCounter: [
    'fjord-hall-steamholt-master',
    'fjord-hall-northsound-master',
    FJORD_CHAMPION.id as string,
  ],
  masher: [
    'fjord-hall-harrow-master',
    'fjord-hall-pinecrest-master',
    'fjord-hall-windroost-master',
    'fjord-hall-beaconholm-master',
  ],
  curveExpert: [
    'fjord-hall-windroost-master',
    'fjord-hall-beaconholm-master',
    'fjord-hall-steamholt-master',
    'fjord-hall-northsound-master',
  ],
} as const;

export const split = (ids: readonly string[], miss: readonly string[]) => ({
  meets: ids.filter((id) => !miss.includes(id)),
  misses: ids.filter((id) => miss.includes(id)),
});
