/**
 * The Canopy leaders are won by understanding, not numbers (track LEADERS-canopy; owner decision
 * 2026-12-09 "1+2"). LEADERS-CORE's harness convention at k = 4: tier 4 on a counter-picked party
 * of eight meets the target (hall 1: 80%, others 70%). The masher target is reported, not met:
 * a masher with a random party of eight beats a master of 4–6 at the same level 58–92% of the
 * time, a structural gap the integrator has put to the owner (hall party size); those cases are
 * `it.fails`, so they turn red the day it is fixed. Numbers: planning/leaders-canopy/STATUS.md.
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

describe('Canopy leaders: the skill gap at k = 4', () => {
  for (const id of LEADERS)
    it(`${id}: tier 4 (counter team) meets the target`, () => masterMeetsTarget(byId(id)), T);

  // Structural (owner question on hall party size): reported, not chased with numbers.
  for (const id of LEADERS)
    it.fails(`${id}: masher (random party of eight) within the target`, () => masherMeetsTarget(byId(id)), T);
});
