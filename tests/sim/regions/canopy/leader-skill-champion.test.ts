/**
 * The Canopy champion's skill gap (track LEADERS-canopy), split from `leader-skill.test.ts` so
 * the long runs go in parallel. The masher target holds; tier 4 on a counter team stays under
 * 70% (about 50%), and champion8's pins win that conflict (LEADERS-CORE convention).
 */
import { describe, it } from 'vitest';
import { champion, masherMeetsTarget, masterMeetsTarget, T } from './leaderSkill';

describe('Canopy champion: the skill gap at k = 4', () => {
  it('masher (random party of eight) within the target', () => masherMeetsTarget(champion()), T);
  it.fails(
    'tier 4 (counter team) meets the target (champion8 wins the conflict)',
    () => masterMeetsTarget(champion()),
    T,
  );
});
