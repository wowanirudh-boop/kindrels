/**
 * Sky Shelf leaders against the owner's skill targets (track LEADERS-sky-shelf; owner decision
 * 2026-12-09, "1+2"), measured with LEADERS-CORE's harness (`tests/sim/balance/skillGap.ts`) at
 * k = 5, Normal, the player at the leader's top band position:
 * - the masher (strongest hit, never switches, no Calls, items or combos) wins at most 25%;
 * - the tier-4 player wins at least 70%;
 * - hall masters also keep curve1's band for the curve's expert (8 Kindrels, tier 3): ≥ 87%.
 *
 * The same 30-battle sample per row (seed 20261209) as the table in
 * planning/leaders-sky-shelf/STATUS.md (smaller samples swing by ±0.1). Three leaders miss a
 * target today (Aldo and Aurel: the tier-4 player wins 60%; Brask: the masher wins 33%); they
 * are written as expected failures so
 * the gap stays visible and the test asks to be updated the moment a change closes it. No
 * target is loosened.
 */
import { describe, expect, it } from 'vitest';
import { SKY_SHELF_HALLS, SKY_SHELF_TRAINERS } from '../../../../content/regions/sky-shelf/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { rateOf, SKILL_GAP_TARGETS, skillGap } from '../../balance/skillGap';
import { skillGap as curveExpert, SKY_SHELF_K } from './skillGap';

const RUNS = 30;
const SEED = 20261209;
/** curve1's hall target for the expert. */
const CURVE_EXPERT_MIN = 0.87;

const def = (id: string) => SKY_SHELF_TRAINERS.find((t) => t.id === id) as TrainerDef;
const isHall = (id: string) => SKY_SHELF_HALLS.some((h) => h.hallMasterId === id);

function measure(id: string) {
  const r = skillGap({ def: def(id), k: SKY_SHELF_K, runs: RUNS, seed: SEED, players: ['masher', 'master'] });
  expect(r.errors).toEqual([]);
  return { masher: rateOf(r, 'masher'), master: rateOf(r, 'master') };
}

const MEETS = [
  'sky-shelf-master-orla',
  'sky-shelf-master-ilka',
  'sky-shelf-master-marit',
  'sky-shelf-master-wyn',
  'sky-shelf-asc-provost-liesl',
  'sky-shelf-asc-strand',
];
const KNOWN_GAPS = ['sky-shelf-master-aldo', 'sky-shelf-dom-captain-brask', 'sky-shelf-champion-aurel'];

describe('Sky Shelf leaders are beaten by understanding, not by mashing', () => {
  it.each(MEETS)(
    '%s: masher ≤ 25%, tier 4 ≥ 70%',
    (id) => {
      const m = measure(id);
      expect(m.masher).toBeLessThanOrEqual(SKILL_GAP_TARGETS.masherMax);
      expect(m.master).toBeGreaterThanOrEqual(SKILL_GAP_TARGETS.masterMin);
    },
    300_000,
  );

  it.fails.each(KNOWN_GAPS)(
    '%s: masher ≤ 25%, tier 4 ≥ 70% (known gap, see STATUS.md)',
    (id) => {
      const m = measure(id);
      expect(m.masher).toBeLessThanOrEqual(SKILL_GAP_TARGETS.masherMax);
      expect(m.master).toBeGreaterThanOrEqual(SKILL_GAP_TARGETS.masterMin);
    },
    300_000,
  );

  const curve = (id: string) => {
    const r = curveExpert(def(id), 'expert', { runs: RUNS, seed: SEED });
    expect(r.errors).toEqual([]);
    expect(r.tally.rate).toBeGreaterThanOrEqual(CURVE_EXPERT_MIN);
  };
  /** Ilka's curve expert wins 26 of 30 (0.867): one battle short of curve1's 87%. */
  const CURVE_GAPS = ['sky-shelf-master-ilka'];
  const halls = SKY_SHELF_HALLS.map((h) => h.hallMasterId as string).filter(isHall);

  it.each(halls.filter((id) => !CURVE_GAPS.includes(id)))(
    '%s: the curve’s expert keeps curve1’s hall band (≥ 87%)',
    curve,
    300_000,
  );
  it.fails.each(CURVE_GAPS)('%s: the curve’s expert keeps curve1’s hall band (known gap)', curve, 300_000);
});
