/**
 * Town-life checks, enforcing (track TOWNLIFE-CORE, owner direction v0.69). With
 * `TOWNLIFE_ENFORCE` on (`config.ts`) every check must have no offender. Until then each check
 * must be no worse than its baseline count, so the problem cannot grow while the region tracks
 * fix it.
 */
import { describe, expect, it } from 'vitest';
import {
  blockedDoors,
  cloneCount,
  hallsAtTop,
  hallZone,
  interiorClones,
  overusedTemplates,
  routesWithoutBeat,
  similarGateVillages,
  similarTowns,
  towns,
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

  it('no town plan (hall position and road band) is used by more than three towns', () => {
    const groups = overusedTemplates();
    const n = groups.reduce((k, g) => k + g.towns.length, 0);
    const text = groups.map((g) => `${g.template}: ${g.towns.join(', ')}`).join('; ');
    expect(n, text).toBeLessThanOrEqual(limit(BASELINE.townsInOverusedTemplates));
  });

  it('no two gate villages share a layout', () => {
    const pairs = similarGateVillages().map((p) => `${p.a} ~ ${p.b} (${p.score.toFixed(2)})`);
    expect(pairs.length, pairs.join('; ')).toBeLessThanOrEqual(limit(BASELINE.similarGateVillagePairs));
  });

  it('halls do not all stand at the top of their town (at most half of them)', () => {
    const top = hallsAtTop();
    const max = TOWNLIFE_ENFORCE ? 0 : BASELINE.hallsAtTopOverHalf;
    const withHall = towns().filter((t) => hallZone(t) !== 'none').length;
    const over = Math.max(0, top.length - Math.floor(withHall / 2));
    expect(over, top.join(', ')).toBeLessThanOrEqual(max);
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

  // Not behind the switch: a door nobody can reach is a bug, not sameness (integrator request
  // after Highbough Hall's door was boxed in). None on 2026-12-09.
  it('every door, warp arrival and quest giver can be reached with every sign, NPC and trainer in place', () => {
    const blocked = blockedDoors().map((b) => `${b.area} ${b.what} (${b.x}, ${b.y})`);
    expect(blocked, blocked.join('; ')).toEqual([]);
  });
});
