/**
 * The Starwell leaders reward skill (track LEADERS-starwell; owner decision 2026-12-09, "1+2"):
 * against every hall master, the Claim Boss and the champion, at band level and k = 2 (Starwell's
 * place in the standard order), the smart player (AI tier 4) wins far more often than the masher
 * (tier 1, the strongest attack and never a switch). The CI case pins that gap on a small seeded
 * sample (deterministic). The targets themselves (masher ≤ 25%, smart ≥ 70%) need about 120
 * battles per tier for a ±4-point estimate. That measurement runs on demand:
 *
 *   STARWELL_GAP=1 npx vitest run tests/sim/regions/starwell/skillGap.test.ts
 *
 * planning/leaders-starwell/STATUS.md has its last results, with the two leaders that miss a
 * target (Canyonmouth's smart rate, Ember's masher rate) and why.
 */
import { describe, expect, it } from 'vitest';
import { STARWELL_TRAINERS } from '../../../../content/regions/starwell/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { MASHER, SMART, skillGap } from './skillGap';

const K = 2;
const LEADERS = STARWELL_TRAINERS.filter((t) => ['hallMaster', 'factionLeader', 'champion'].includes(t.role));
/** The champion meets the player at its own band position, as halls do. */
const at = (t: TrainerDef) => (t.role === 'champion' ? { playerPos: t.relLevel[1] } : {});

/** CI: 24 battles per tier, one seed. */
const CI_RUNS = 24;
const CI_SEED = 101;
/** The smallest smart-minus-masher gap the CI sample allows (the full runs measure 40–68 points). */
const CI_GAP_MIN = 0.3;

describe('Starwell leaders: the smart player beats the masher (k = 2, CI sample)', () => {
  it.each(LEADERS.map((t) => [t.id, t] as const))(
    '%s',
    (_, t) => {
      const masher = skillGap({ trainer: t, k: K, tier: MASHER, runs: CI_RUNS, seed: CI_SEED, ...at(t) });
      const smart = skillGap({ trainer: t, k: K, tier: SMART, runs: CI_RUNS, seed: CI_SEED, ...at(t) });
      expect(masher.errors).toEqual([]);
      expect(smart.errors).toEqual([]);
      expect(smart.rate - masher.rate).toBeGreaterThanOrEqual(CI_GAP_MIN);
    },
    180_000,
  );
});

/** The full measurement: 3 seeds × 40 battles per tier. */
const FULL_SEEDS = [101, 202, 303];
const FULL_RUNS = 40;
const MASHER_MAX = 0.25;
const SMART_MIN = 0.7;

describe.runIf(process.env.STARWELL_GAP === '1')(
  'Starwell leaders: the skill-gap targets (k = 2, full)',
  () => {
    it.each(LEADERS.map((t) => [t.id, t] as const))(
      '%s',
      (_, t) => {
        const rate = (tier: typeof MASHER) => {
          let w = 0;
          let g = 0;
          for (const seed of FULL_SEEDS) {
            const r = skillGap({ trainer: t, k: K, tier, runs: FULL_RUNS, seed, ...at(t) });
            w += r.rate * r.games;
            g += r.games;
          }
          return w / g;
        };
        const masher = rate(MASHER);
        const smart = rate(SMART);
        console.log(`${t.id}: masher ${(masher * 100).toFixed(0)}%, smart ${(smart * 100).toFixed(0)}%`);
        expect.soft(masher, `${t.id} masher`).toBeLessThanOrEqual(MASHER_MAX);
        expect.soft(smart, `${t.id} smart`).toBeGreaterThanOrEqual(SMART_MIN);
      },
      1_800_000,
    );
  },
);
