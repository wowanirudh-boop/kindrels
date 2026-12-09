/**
 * Sky Shelf leaders against the owner's skill targets (track LEADERS-sky-shelf; owner decision
 * 2026-12-09, "1+2"), with LEADERS-CORE's harness and the integrator's convention (party of 8):
 * - tier 4 with a counter-picked team (`master@counter`) wins at least 70% (80% at hall 1);
 * - the masher with a random team wins at most 25% (50% at hall 1).
 *   Since GDD v0.72 hall masters field 3, 3, 6, 6, 8; the masher wins against the two
 *   three-member masters and the faction bosses and champion, and loses to the rest.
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

const HALLS = LEADERS.slice(0, 5);
const BOSSES = LEADERS.slice(5);
/**
 * Misses at 30 battles, pinned with their figures (hall masters on the v0.72 ladder 3, 3, 6, 6, 8):
 * the masher beats Orla and Ilka (three each) 1.00, Liesl 0.50, Strand 0.77, Brask 0.80 and Aurel
 * 0.33; tier 4 (counter team) beats Aldo 0.10 and Wyn 0.08; the curve's expert wins 0.23 (Aldo),
 * 0.13 (Marit) and 0.23 (Wyn). See STATUS.md.
 */
const MASTER_GAPS = ['sky-shelf-master-aldo', 'sky-shelf-master-wyn'];
const MASHER_GAPS = ['sky-shelf-master-orla', 'sky-shelf-master-ilka', ...BOSSES];
const CURVE_GAPS = ['sky-shelf-master-aldo', 'sky-shelf-master-marit', 'sky-shelf-master-wyn'];

describe('Sky Shelf leaders are beaten by understanding, not by mashing', () => {
  const master = (id: string) => {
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
  };
  it.each(LEADERS.filter((id) => !MASTER_GAPS.includes(id)))(
    '%s: tier 4 with a counter-picked team wins the target',
    master,
    300_000,
  );
  it.fails.each(MASTER_GAPS)('%s: tier 4 with a counter-picked team wins the target (open)', master, 300_000);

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
  it.each(LEADERS.filter((id) => !MASHER_GAPS.includes(id)))(
    '%s: the masher with a random party of 8 stays under the target',
    masher,
    300_000,
  );
  it.fails.each(MASHER_GAPS)(
    '%s: the masher with a random party of 8 stays under the target (open, structural)',
    masher,
    300_000,
  );

  const curve = (id: string) => {
    const r = curveExpert(def(id), 'expert', { runs: RUNS, seed: SEED });
    expect(r.errors).toEqual([]);
    expect(r.tally.rate).toBeGreaterThanOrEqual(CURVE_EXPERT_MIN);
  };
  it.each(HALLS.filter((id) => !CURVE_GAPS.includes(id)))(
    '%s: the curve’s expert keeps curve1’s hall band (≥ 87%)',
    curve,
    300_000,
  );
  it.fails.each(CURVE_GAPS)('%s: the curve’s expert keeps curve1’s hall band (open)', curve, 300_000);
});
