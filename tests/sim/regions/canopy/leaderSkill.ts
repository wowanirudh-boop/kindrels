/**
 * Shared by the Canopy leader skill-gap tests (track LEADERS-canopy): LEADERS-CORE's harness at
 * k = 4 (the k the balance curve plays the Canopy Ruins at), with its convention: party of
 * eight, the masher on a random team, tier 4 on a counter-picked team; hall 1 has its own pair
 * of targets. See `leader-skill.test.ts`.
 */
import { expect } from 'vitest';
import {
  CANOPY_CHAMPION,
  CANOPY_FACTION_TRAINERS,
  CANOPY_HALL_TRAINERS,
} from '../../../../content/regions/canopy/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { rateOf, SKILL_GAP_TARGETS, SKILL_GAP_TARGETS_HALL1, skillGap } from '../../balance/skillGap';

export const K = 4;
export const RUNS = 12;
export const SEED = 20261209;
export const T = 300_000;

export const byId = (id: string) =>
  [...CANOPY_HALL_TRAINERS, ...CANOPY_FACTION_TRAINERS].find((t) => t.id === id) as TrainerDef;
/** The champion as the game fields her: the region pack's eight. */
export const champion = () =>
  regionPacks()
    .get('canopy')
    ?.trainers.find((t) => t.id === CANOPY_CHAMPION.id) as TrainerDef;

const targetsFor = (def: TrainerDef) =>
  def.id === 'canopy-hall-rootfall-master' ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS;
const posFor = (def: TrainerDef) => (def.role === 'champion' ? { playerPos: 1000 } : {});

/** Tier 4 with a counter-picked party of eight wins at least the target. */
export function masterMeetsTarget(def: TrainerDef): void {
  const r = skillGap({
    def,
    k: K,
    runs: RUNS,
    seed: SEED,
    players: ['master'],
    teams: ['counter'],
    ...posFor(def),
  });
  expect(r.errors).toEqual([]);
  expect(rateOf(r, 'master@counter'), `${def.id} tier 4 (counter)`).toBeGreaterThanOrEqual(
    targetsFor(def).masterMin,
  );
}

/** The masher with a random party of eight wins at most the target. */
export function masherMeetsTarget(def: TrainerDef): void {
  const r = skillGap({
    def,
    k: K,
    runs: RUNS,
    seed: SEED,
    players: ['masher'],
    teams: ['random'],
    ...posFor(def),
  });
  expect(r.errors).toEqual([]);
  expect(rateOf(r, 'masher'), `${def.id} masher (random)`).toBeLessThanOrEqual(targetsFor(def).masherMax);
}
