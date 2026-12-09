/**
 * Shared by the Canopy leader skill-gap tests (track LEADERS-canopy): LEADERS-CORE's harness at
 * k = 4 with the targets as assertions. See `leader-skill.test.ts`.
 */
import { expect } from 'vitest';
import {
  CANOPY_CHAMPION,
  CANOPY_FACTION_TRAINERS,
  CANOPY_HALL_TRAINERS,
} from '../../../../content/regions/canopy/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { rateOf, SKILL_GAP_TARGETS, skillGap } from '../../balance/skillGap';

export const K = 4;
export const RUNS = 48;
export const SEED = 20261209;

export const byId = (id: string) =>
  [...CANOPY_HALL_TRAINERS, ...CANOPY_FACTION_TRAINERS].find((t) => t.id === id) as TrainerDef;
export const champion = () =>
  regionPacks()
    .get('canopy')
    ?.trainers.find((t) => t.id === CANOPY_CHAMPION.id) as TrainerDef;

export function rates(def: TrainerDef): { masher: number; master: number; errors: string[] } {
  const isChampion = def.role === 'champion';
  const r = skillGap({
    def,
    k: K,
    runs: RUNS,
    seed: SEED,
    players: ['masher', 'master'],
    ...(isChampion ? { playerSize: 8, playerPos: 1000 } : {}),
  });
  return { masher: rateOf(r, 'masher'), master: rateOf(r, 'master'), errors: r.errors };
}

export function meetsTargets(def: TrainerDef): void {
  const r = rates(def);
  expect(r.errors).toEqual([]);
  expect(r.masher, `${def.id} masher`).toBeLessThanOrEqual(SKILL_GAP_TARGETS.masherMax);
  expect(r.master, `${def.id} master`).toBeGreaterThanOrEqual(SKILL_GAP_TARGETS.masterMin);
}

export const T = 300_000;
