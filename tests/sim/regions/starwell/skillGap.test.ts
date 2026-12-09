/**
 * The Starwell leaders reward skill (track LEADERS-starwell; owner decision 2026-12-09, "1+2"),
 * on LEADERS-CORE's harness and its convention (integrator ruling, 2026-12-09): a party of 8, the
 * masher on a random team, tier 4 on a counter-picked team, hall 1's own pair of targets. k = 2,
 * the band the balance harness plays Starwell at. A CI-sized sample: 8 paired battles per row.
 * The full measurement (24 per row, with and without plans) is in
 * planning/leaders-starwell/STATUS.md.
 *
 * Since hall masters field eight (GDD v0.71) the masher loses to every hall master; the champion's
 * masher row stays open. Tier 4 on a counter team now misses its target at Canyonmouth,
 * Grassreach, Nightwatch and Fogwharf (it met it at every hall with 4–6 members). Misses are
 * pinned as expected failures, not loosened: a change that meets one turns its case red until it
 * moves to `MASHER_MEETS` or `MASTER_MEETS`.
 */
import { describe, expect, it } from 'vitest';
import { STARWELL_HALL_DEFS, STARWELL_TRAINERS } from '../../../../content/regions/starwell/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { rateOf, SKILL_GAP_TARGETS, SKILL_GAP_TARGETS_HALL1, skillGap } from '../../balance/skillGap';

const K = 2;
const RUNS = 8;
const SEED = 20261209;
const LEADERS = STARWELL_TRAINERS.filter((t) => ['hallMaster', 'factionLeader', 'champion'].includes(t.role));
const HALL1 = STARWELL_HALL_DEFS[0]?.hallMasterId;

/** Leaders whose masher rate meets the target in this sample (all six halls since GDD v0.71). */
const MASHER_MEETS = new Set<string>([
  'starwell-canyonmouth-master',
  'starwell-grassreach-master',
  'starwell-nightwatch-master',
  'starwell-fogwharf-master',
  'starwell-ember-master',
  'starwell-starwell-master',
  'starwell-claim-boss-moreno',
]);

/**
 * Leaders whose tier-4 counter rate meets the target in this sample. With eight-member masters
 * (GDD v0.71) it no longer does for four halls; see STATUS.md.
 */
const MASTER_MEETS = new Set<string>([
  'starwell-ember-master',
  'starwell-starwell-master',
  'starwell-claim-boss-moreno',
  'starwell-champion',
]);

const results = new Map<string, ReturnType<typeof skillGap>>();
function measure(def: TrainerDef) {
  let r = results.get(def.id);
  if (!r) {
    r = skillGap({ def, k: K, runs: RUNS, seed: SEED, players: ['masher', 'master'] });
    results.set(def.id, r);
  }
  return r;
}
const targets = (def: TrainerDef) => (def.id === HALL1 ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS);

describe('Starwell leaders: skill over numbers (k = 2, CI sample)', () => {
  for (const def of LEADERS) {
    const tier4 = () => {
      const r = measure(def);
      expect(r.errors).toEqual([]);
      expect(rateOf(r, 'master@counter')).toBeGreaterThanOrEqual(targets(def).masterMin);
    };
    const t4 = `${def.id}: tier 4 on a counter team wins`;
    if (MASTER_MEETS.has(def.id)) it(t4, tier4, 300_000);
    else it.fails(`${t4} (open since eight-member masters, STATUS.md)`, tier4, 300_000);
    const name = `${def.id}: the masher on a random team loses`;
    const masher = () => expect(rateOf(measure(def), 'masher')).toBeLessThanOrEqual(targets(def).masherMax);
    if (MASHER_MEETS.has(def.id)) it(name, masher, 300_000);
    else it.fails(`${name} (open, STATUS.md)`, masher, 300_000);
  }
});
