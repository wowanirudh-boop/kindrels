/**
 * The Canopy leaders are won by understanding, not numbers (track LEADERS-canopy; owner decision
 * 2026-12-09 "1+2"). LEADERS-CORE's harness convention at k = 4: the masher plays a random party
 * of eight, tier 4 a counter-picked party of eight; hall 1 has its own pair of targets. Every hall
 * master grows through the region, 3, 3, 6, 6, 8, 8 (GDD v0.72). Misses are `it.fails` with their rates, so they turn red the
 * day they are fixed; numbers and reasons: planning/leaders-canopy/STATUS.md.
 */
import { describe, it } from 'vitest';
import { byId, masherMeetsTarget, masterMeetsTarget, T } from './leaderSkill';

const LEADERS = [
  'canopy-hall-rootfall-master',
  'canopy-hall-pyramid-master',
  'canopy-hall-highbough-master',
  'canopy-hall-reefmouth-master',
  'canopy-hall-sinkward-master',
  'canopy-hall-caldera-master',
  'canopy-survey-chief',
];

/** Rows that miss their target at this sample (STATUS.md, "Conflicts"). */
const MISSES: Readonly<Record<string, readonly ('masher' | 'master')[]>> = {
  // Three Kindrels (GDD v0.72) against a party of eight: masher 100% here and at 24 battles.
  'canopy-hall-rootfall-master': ['masher'],
  // Three Kindrels: masher 92% here, 96% at 24 battles.
  'canopy-hall-pyramid-master': ['masher'],
  // Six: tier 4 (counter) 67% here, 79% at 24 battles (borderline).
  'canopy-hall-highbough-master': ['master'],
  // Six: masher 58% here, 46% at 24 battles.
  'canopy-hall-reefmouth-master': ['masher'],
  // Eight: tier 4 (counter) 67% here, 71% at 24 battles (borderline).
  'canopy-hall-sinkward-master': ['master'],
};

describe('Canopy leaders: the skill gap at k = 4', () => {
  for (const id of LEADERS) {
    const miss = MISSES[id] ?? [];
    (miss.includes('master') ? it.fails : it)(
      `${id}: tier 4 (counter team) meets the target`,
      () => masterMeetsTarget(byId(id)),
      T,
    );
    (miss.includes('masher') ? it.fails : it)(
      `${id}: masher (random party of eight) within the target`,
      () => masherMeetsTarget(byId(id)),
      T,
    );
  }
});
