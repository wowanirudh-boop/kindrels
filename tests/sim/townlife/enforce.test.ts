/**
 * Town-life checks, enforcing (track TOWNLIFE-CORE, owner direction v0.69). With
 * `TOWNLIFE_ENFORCE` on (`config.ts`) every check must have no offender. Until then each check
 * must be no worse than its baseline count, so the problem cannot grow while the region tracks
 * fix it.
 */
import { describe, expect, it } from 'vitest';
import {
  cloneCount,
  interiorClones,
  routesWithoutBeat,
  similarTowns,
  townsWithoutQuestGiver,
} from './analysis';
import { BASELINE, TOWNLIFE_ENFORCE } from './config';

const limit = (base: number) => (TOWNLIFE_ENFORCE ? 0 : base);
const mode = TOWNLIFE_ENFORCE ? 'enforcing: none allowed' : 'baseline: no worse than 2026-12-09';

describe(`town-life checks (${mode})`, () => {
  it('no two towns share a layout', () => {
    const pairs = similarTowns().map((p) => `${p.a} ~ ${p.b} (${p.score.toFixed(2)})`);
    expect(pairs.length, pairs.join('; ')).toBeLessThanOrEqual(limit(BASELINE.similarTownPairs));
  });

  it('every route between two towns has a story trigger or scripted beat', () => {
    const bare = routesWithoutBeat().map((l) => l.route);
    expect(bare.length, bare.join(', ')).toBeLessThanOrEqual(limit(BASELINE.routesWithoutBeat));
  });

  it('every town has a quest giver', () => {
    const none = townsWithoutQuestGiver();
    expect(none.length, none.join(', ')).toBeLessThanOrEqual(limit(BASELINE.townsWithoutQuestGiver));
  });

  it('mending houses and stores differ from town to town', () => {
    const groups = interiorClones();
    const text = groups.map((g) => `${g.room}: ${g.towns.join(', ')}`).join('; ');
    expect(cloneCount(groups), text).toBeLessThanOrEqual(limit(BASELINE.clonedInteriors));
  });
});
