/**
 * The Canopy leaders are won by understanding, not numbers (track LEADERS-canopy; owner decision
 * 2026-12-09 "1+2"). LEADERS-CORE's harness at k = 4, the k the balance curve plays the Canopy
 * Ruins at: the masher (strongest expected hit, never switches, no Calls, items or combos) wins
 * at most 25%, the tier-4 player at least 70%. The champion is measured as `champion8.test.ts`
 * measures it: the party of eight at the band top, against the region pack's eight.
 *
 * 48 battles per persona with a fixed seed: the same paired battles as the table in
 * planning/leaders-canopy/STATUS.md (which adds the over-levelled masher and the no-plan rows).
 * Where a target is not met the case is `it.fails` with the measured numbers, so the conflict
 * stays visible and the test turns red the day it is fixed (STATUS.md, "Conflicts").
 */
import { describe, it } from 'vitest';
import { byId, meetsTargets, T } from './leaderSkill';

describe('Canopy leaders: the skill gap at k = 4', () => {
  for (const id of [
    'canopy-hall-rootfall-master',
    'canopy-hall-reefmouth-master',
    'canopy-hall-sinkward-master',
    'canopy-survey-chief',
  ])
    it(`${id}: masher ≤ 25%, tier 4 ≥ 70%`, () => meetsTargets(byId(id)), T);

  // Conflict (STATUS.md): the set-up plan narrows the gap to about 30 points at every strength
  // tried; at 48 battles the masher wins 40%, tier 4 73%.
  it.fails(
    'canopy-hall-pyramid-master: masher ≤ 25%, tier 4 ≥ 70%',
    () => meetsTargets(byId('canopy-hall-pyramid-master')),
    T,
  );

  // Conflict (STATUS.md), borderline: the masher wins 25%, tier 4 69% (one battle short).
  it.fails(
    'canopy-hall-highbough-master: masher ≤ 25%, tier 4 ≥ 70%',
    () => meetsTargets(byId('canopy-hall-highbough-master')),
    T,
  );

  // Conflict (STATUS.md): at 48 battles the masher wins 31%, tier 4 77%.
  it.fails(
    'canopy-hall-caldera-master: masher ≤ 25%, tier 4 ≥ 70%',
    () => meetsTargets(byId('canopy-hall-caldera-master')),
    T,
  );
});
