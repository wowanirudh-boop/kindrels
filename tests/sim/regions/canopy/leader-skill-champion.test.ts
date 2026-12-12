/**
 * The Canopy champion's skill gap (track LEADERS-canopy), split from `leader-skill.test.ts` so
 * the long runs go in parallel. Both targets hold with the v0.85 stat roles.
 */
import { describe, it } from 'vitest';
import { champion, masherMeetsTarget, masterMeetsTarget, T } from './leaderSkill';

describe('Canopy champion: the skill gap at k = 4', () => {
  it('masher (random party of eight) within the target', () => masherMeetsTarget(champion()), T);
  it('tier 4 (counter team) meets the target', () => masterMeetsTarget(champion()), T);
});
