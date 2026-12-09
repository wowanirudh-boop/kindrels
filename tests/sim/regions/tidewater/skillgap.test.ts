/**
 * Tidewater leaders against a prepared player (track LEADERS-tidewater). Integrator ruling
 * 2026-12-09: the hall masher target is structural (a random party of eight beats masters of
 * four to six at equal level whatever the plan) and is reported, not chased with numbers; the
 * binding target is the tier-4 player with a counter-picked team, at least 70%. This CI pin plays
 * that target with this track's harness (`./skillgap.ts`) on a small deterministic sample; the
 * full measurement, masher figures included, is in planning/leaders-tidewater/STATUS.md.
 */
import { describe, expect, it } from 'vitest';
import { TIDEWATER_TRAINER_DEFS } from '../../../../content/regions/tidewater/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { skillGap } from './skillgap';

const RUNS = 10;
const SEED = 20261209;
const def = (id: string): TrainerDef => {
  const d = TIDEWATER_TRAINER_DEFS.find((t) => t.id === id);
  if (!d) throw new Error(`no trainer ${id}`);
  return d;
};

/** The leaders of halls 2–6 and the Order lieutenant (hall 1 is measured off the eased first leg). */
const LEADERS = [
  'tidewater-master-pask',
  'tidewater-master-quayle',
  'tidewater-master-kerrow',
  'tidewater-master-wickett',
  'tidewater-teague',
] as const;

/**
 * Leaders that miss the tier-4 target at their GDD v0.72 size, pinned as known misses (integrator,
 * 2026-12-09); rates in STATUS.md. Vane (three Kindrels, doubles): 33% over 40 runs at k 0.
 */
const MISSES = ['tidewater-master-vane'] as const;

function preparedRate(id: string): number {
  const r = skillGap(def(id), 'smart', { k: 0, runs: RUNS, seed: SEED, team: 'counter' });
  expect(r.errors).toEqual([]);
  expect(r.games).toBe(RUNS);
  return r.rate;
}

describe('Tidewater leaders against a prepared tier-4 player (k 0, Normal, band level)', () => {
  it.each(LEADERS)(
    '%s is beaten at least 70%% of the time with a counter-picked team',
    (id) => {
      expect(preparedRate(id)).toBeGreaterThanOrEqual(0.7);
    },
    120_000,
  );

  it.fails.each(MISSES)(
    '%s is beaten at least 70%% of the time with a counter-picked team (known miss)',
    (id) => {
      expect(preparedRate(id)).toBeGreaterThanOrEqual(0.7);
    },
    120_000,
  );
});
