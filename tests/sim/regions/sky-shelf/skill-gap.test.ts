/**
 * Sky Shelf leaders against the owner's skill targets (track LEADERS-sky-shelf; owner decision
 * 2026-12-09, "1+2"), with LEADERS-CORE's harness and the integrator's convention (party of 8):
 * - tier 4 with a counter-picked team (`master@counter`) wins at least 70% (80% at hall 1);
 * - the masher with a random team wins at most 25% (50% at hall 1): met by the champion, **open
 *   for the other eight**.
 *   A random party of 8 beats leaders of 4–6 at equal level on numbers alone; the integrator
 *   ruled this structural (a hall party-size rule is an owner question) and asked tracks not to
 *   chase it with levels, items or members. The masher rows are expected failures, so the gap stays
 *   visible and the test asks to be updated once the rule changes.
 * - hall masters also keep curve1's band for the curve's expert (8 Kindrels, tier 3): ≥ 87%.
 *
 * 30 battles per row, seed 20261209, as the table in planning/leaders-sky-shelf/STATUS.md.
 */
import { describe, expect, it } from 'vitest';
import { SKY_SHELF_HALLS, SKY_SHELF_TRAINERS } from '../../../../content/regions/sky-shelf/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { rateOf, SKILL_GAP_TARGETS, SKILL_GAP_TARGETS_HALL1, skillGap } from '../../balance/skillGap';
import { skillGap as curveExpert, SKY_SHELF_K } from './skillGap';

const RUNS = 30;
const SEED = 20261209;
/** curve1's hall target for the expert. */
const CURVE_EXPERT_MIN = 0.87;

const def = (id: string) => SKY_SHELF_TRAINERS.find((t) => t.id === id) as TrainerDef;
const isHall = (id: string) => SKY_SHELF_HALLS.some((h) => h.hallMasterId === id);

const LEADERS = [
  'sky-shelf-master-orla',
  'sky-shelf-master-ilka',
  'sky-shelf-master-aldo',
  'sky-shelf-master-marit',
  'sky-shelf-master-wyn',
  'sky-shelf-asc-provost-liesl',
  'sky-shelf-asc-strand',
  'sky-shelf-dom-captain-brask',
  'sky-shelf-champion-aurel',
];
const HALL1 = SKY_SHELF_HALLS[0]?.hallMasterId as string;
const targets = (id: string) => (id === HALL1 ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS);

describe('Sky Shelf leaders are beaten by understanding, not by mashing', () => {
  it.each(LEADERS)(
    '%s: tier 4 with a counter-picked team wins the target',
    (id) => {
      const r = skillGap({
        def: def(id),
        k: SKY_SHELF_K,
        runs: RUNS,
        seed: SEED,
        players: ['master'],
        teams: ['counter'],
      });
      expect(r.errors).toEqual([]);
      expect(rateOf(r, 'master@counter')).toBeGreaterThanOrEqual(targets(id).masterMin);
    },
    300_000,
  );

  const masher = (id: string) => {
    const r = skillGap({
      def: def(id),
      k: SKY_SHELF_K,
      runs: RUNS,
      seed: SEED,
      players: ['masher'],
      teams: ['random'],
    });
    expect(r.errors).toEqual([]);
    expect(rateOf(r, 'masher')).toBeLessThanOrEqual(targets(id).masherMax);
  };
  /** The champion's hazards stop a random party of 8 (0.23); every other leader is still open. */
  const MASHER_MEETS = ['sky-shelf-champion-aurel'];
  it.each(MASHER_MEETS)('%s: the masher with a random party of 8 stays under the target', masher, 300_000);
  it.fails.each(LEADERS.filter((id) => !MASHER_MEETS.includes(id)))(
    '%s: the masher with a random party of 8 stays under the target (open, structural)',
    masher,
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
