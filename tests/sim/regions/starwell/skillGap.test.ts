/**
 * The Starwell leaders reward skill (track LEADERS-starwell; owner decision 2026-12-09, "1+2"),
 * on LEADERS-CORE's harness and its convention (integrator ruling, 2026-12-09): a party of 8, the
 * masher on a random team, tier 4 on a counter-picked team, hall 1's own pair of targets. k = 2,
 * the band the balance harness plays Starwell at. A CI-sized sample: 8 paired battles per row.
 * The full measurement (24 per row, with and without plans) is in
 * planning/leaders-starwell/STATUS.md.
 *
 * Tier 4 on a counter team meets its target against every leader. The masher target is open for
 * four leaders in this sample and five in the full run (Canyonmouth since its first leg was
 * made fair to every starter): structural per the ruling, a random party
 * of 8 against a team of 4–6 at the same level. Those are pinned as expected failures, not loosened: a change that meets one turns its
 * case red until it moves to `MASHER_MEETS`.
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

/** Leaders whose masher rate meets the target in this sample. */
const MASHER_MEETS = new Set<string>([
  'starwell-grassreach-master',
  'starwell-nightwatch-master',
  'starwell-claim-boss-moreno',
  // Meets in this sample; the full 24-battle measurement puts it at 29% (STATUS.md).
  'starwell-starwell-master',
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
    it(`${def.id}: tier 4 on a counter team wins`, () => {
      const r = measure(def);
      expect(r.errors).toEqual([]);
      expect(rateOf(r, 'master@counter')).toBeGreaterThanOrEqual(targets(def).masterMin);
    }, 300_000);
    const name = `${def.id}: the masher on a random team loses`;
    const masher = () => expect(rateOf(measure(def), 'masher')).toBeLessThanOrEqual(targets(def).masherMax);
    if (MASHER_MEETS.has(def.id)) it(name, masher, 300_000);
    else it.fails(`${name} (open, STATUS.md)`, masher, 300_000);
  }
});
