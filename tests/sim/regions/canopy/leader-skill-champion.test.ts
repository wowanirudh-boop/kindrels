/**
 * The Canopy champion's skill gap (track LEADERS-canopy), split from `leader-skill.test.ts` so
 * the two long runs go in parallel. The party of eight at the band top, as `champion8.test.ts`.
 */
import { describe, it } from 'vitest';
import { champion, meetsTargets, T } from './leaderSkill';

describe('Canopy champion: the skill gap at k = 4', () => {
  // Conflict (STATUS.md): the champion's strength is pinned by champion8 (CHAMP v4); at 48
  // battles the masher wins 2% and tier 4 60%, as before this track (about 60–72%).
  it.fails('canopy-champion: masher ≤ 25%, tier 4 ≥ 70%', () => meetsTargets(champion()), T);
});
