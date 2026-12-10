/**
 * Iron Capital leaders against LEADERS-CORE's skill-gap harness (integrator's convention,
 * 2026-12-09): party 8; the masher with a random team; tier 4 with a counter-picked team; hall 1
 * at masher ≤ 0.50 and tier 4 ≥ 0.80, the others at ≤ 0.25 and ≥ 0.70. A CI-sized sample (6
 * battles per row, fixed seed, so deterministic); the 30-battle figures are in
 * planning/leaders-iron-capital/STATUS.md. An advanced region: every hall master fields eight (GDD v0.74). The masher target is structural (an open owner
 * question on hall party size), so a miss is pinned with `it.fails`, never chased with numbers.
 */
import { describe, expect, it } from 'vitest';
import { fieldedOn } from '../../../../content/regions/iron-capital/trainers';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { regionPacks } from '../../../../src/game/campaign/regions';
import {
  rateOf,
  SKILL_GAP_TARGETS,
  SKILL_GAP_TARGETS_HALL1,
  type SkillGapResult,
  skillGap,
} from '../../balance/skillGap';

const RUNS = 6;
const SEED = 20261209;
const K = 6;

const pack = regionPacks().get('iron-capital');
// The Normal team (v0.76): Hard and Master alternates are left out, as the builder will once
// track DIFFICULTY's milestone 1 reads `difficulties`.
const def = (id: string) => fieldedOn(pack?.trainers.find((t) => t.id === id) as TrainerDef, 'normal');
const cache = new Map<string, SkillGapResult>();
function gap(id: string): SkillGapResult {
  let r = cache.get(id);
  if (!r) {
    r = skillGap({ def: def(id), k: K, runs: RUNS, seed: SEED, players: ['masher', 'master'] });
    cache.set(id, r);
  }
  expect(r.errors).toEqual([]);
  return r;
}

/** [trainer, hall 1, masher meets, tier 4 meets] at this sample (pinned; updated 2026-12-10, owner-approved, for thematic learnsets). */
const ROWS: readonly [string, boolean, boolean, boolean][] = [
  ['ic-hall-metal-kessel', true, true, false], // masher 0.17, tier 4 counter 0.17
  ['ic-hall-electric-voss', false, true, false], // masher 0.00, tier 4 counter 0.00
  ['ic-hall-poison-fenk', false, true, false], // masher 0.00, tier 4 counter 0.67
  ['ic-hall-fighting-pflug', false, true, true], // meets tier 4 target after thematic learnsets
  ['ic-hall-dark-graue', false, true, true], // masher 0.00, tier 4 counter 1.00
  ['ic-hall-doubles-marrow', false, true, false], // masher 0.00, tier 4 counter 0.33
  ['ic-hall-fire-brand', false, false, true], // masher 0.33, tier 4 counter >= 0.70 after thematic learnsets
  ['ic-dominion-marshal-kael', false, false, true], // masher 0.33, tier 4 counter >= 0.70 after thematic learnsets
  ['ic-champion-stahl', false, true, false], // masher 0.17, tier 4 counter 0.50
];

describe('Iron Capital leaders: skill gap (LEADERS-CORE harness)', () => {
  for (const [id, hall1, masherOk, masterOk] of ROWS) {
    const t = hall1 ? SKILL_GAP_TARGETS_HALL1 : SKILL_GAP_TARGETS;
    (masherOk ? it : it.fails)(
      `${id}: the masher with a random party wins at most ${t.masherMax}`,
      () => {
        expect(rateOf(gap(id), 'masher')).toBeLessThanOrEqual(t.masherMax);
      },
      300_000,
    );
    (masterOk ? it : it.fails)(
      `${id}: tier 4 with a counter party wins at least ${t.masterMin}`,
      () => {
        expect(rateOf(gap(id), 'master@counter')).toBeGreaterThanOrEqual(t.masterMin);
      },
      300_000,
    );
  }
});
