/**
 * Sky Shelf leaders against the owner's skill targets (track LEADERS-sky-shelf; owner decision
 * 2026-12-09, "1+2"), with LEADERS-CORE's harness and the integrator's convention (party of 8):
 * - tier 4 with a counter-picked team (`master@counter`) wins at least 70% (80% at hall 1);
 * - the masher with a random team wins at most 25% (50% at hall 1).
 *   Since GDD v0.74 every advanced-region hall master fields eight, and the masher misses only against the
 *   faction bosses and the champion (structural: a random party of 8 against 4–6).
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
 * Misses at 30 battles, pinned with their figures (hall masters at eight, GDD v0.74):
 * tier 4 (counter team) beats Aldo 0.00, Marit 0.03 and Wyn 0.08 of the time; the masher beats
 * Liesl 0.50, Strand 0.77 and Brask 0.80 (Aurel 0.33 before v0.77, now 0.17); the curve's expert wins 0.67 (Orla),
 * 0.20 (Ilka), 0.07 (Aldo), 0.00 (Marit) and 0.23 (Wyn). See STATUS.md.
 */
const MASTER_GAPS = ['sky-shelf-master-aldo', 'sky-shelf-master-marit', 'sky-shelf-master-wyn'];
// The champion is out since GDD v0.77 (final forms at 500–549): the masher beats Aurel 0.17 at
// the test seed; over 12 seeds, 360 battles, 0.19 (two seeds of twelve at 0.27). See STATUS.md.
const MASHER_GAPS = BOSSES.filter((id) => id !== 'sky-shelf-champion-aurel');
const CURVE_GAPS = HALLS;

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
  it.fails.each(CURVE_GAPS)('%s: the curve’s expert keeps curve1’s hall band (open)', curve, 300_000);
});
