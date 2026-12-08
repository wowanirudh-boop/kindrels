/**
 * Tidewater leaders against the "bigger numbers" player (track LEADERS-tidewater): a CI-sized pin
 * of the masher's win rate (`./skillgap.ts`) against the leaders whose plans meet the brief's
 * target (masher at most 25% at band level). The full measurement, with the expert and the
 * tier-4 smart player, is in planning/leaders-tidewater/STATUS.md; the smart player is too slow
 * for CI at a useful sample size. Deterministic: the harness is seeded.
 */
import { describe, expect, it } from 'vitest';
import { TIDEWATER_TRAINER_DEFS } from '../../../../content/regions/tidewater/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { skillGap } from './skillgap';

const RUNS = 30;
const SEED = 20261209;
const def = (id: string): TrainerDef => {
  const d = TIDEWATER_TRAINER_DEFS.find((t) => t.id === id);
  if (!d) throw new Error(`no trainer ${id}`);
  return d;
};

/** Leaders whose plan holds the masher to the brief's 25% (full runs: STATUS.md). */
const MEETS = ['tidewater-master-vane', 'tidewater-master-kerrow', 'tidewater-teague'] as const;

describe('Tidewater leaders against the masher (k 0, Normal, band level)', () => {
  it.each(MEETS)('%s holds the masher to at most 25%%', (id) => {
    const r = skillGap(def(id), 'masher', { k: 0, runs: RUNS, seed: SEED });
    expect(r.errors).toEqual([]);
    expect(r.games).toBe(RUNS);
    expect(r.rate).toBeLessThanOrEqual(0.25);
  });
});
