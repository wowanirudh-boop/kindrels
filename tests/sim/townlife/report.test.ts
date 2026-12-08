/**
 * Town-life report (track TOWNLIFE-CORE, owner direction v0.69): prints every offender of the
 * four anti-sameness checks and passes. Run `npm run townlife-report` to see it. The enforcing
 * version is `enforce.test.ts`; the switch is `config.ts`.
 */
import { describe, expect, it } from 'vitest';
import {
  cloneCount,
  interiorClones,
  LAYOUT_SIMILARITY_MAX,
  routeLegs,
  routesWithoutBeat,
  similarTowns,
  towns,
  townsWithoutQuestGiver,
} from './analysis';

const log = (title: string, lines: readonly string[]) =>
  console.info([`[townlife] ${title}: ${lines.length}`, ...lines.map((l) => `  ${l}`)].join('\n'));

describe('town-life report (passes; prints offenders)', () => {
  it('town layouts: pairs more alike than the threshold', () => {
    const pairs = similarTowns();
    log(
      `town pairs above ${LAYOUT_SIMILARITY_MAX} of ${towns().length} towns`,
      pairs.map((p) => `${p.a} ~ ${p.b}: ${p.score.toFixed(2)}`),
    );
    expect(Array.isArray(pairs)).toBe(true);
  });

  it('routes between towns with no story beat', () => {
    const bare = routesWithoutBeat();
    log(
      `routes without a beat of ${routeLegs().length}`,
      bare.map((l) => `${l.region}/${l.route} (joins ${l.towns.join(', ')})`),
    );
    expect(Array.isArray(bare)).toBe(true);
  });

  it('towns with no quest giver', () => {
    const none = townsWithoutQuestGiver();
    log(`towns without a quest giver of ${towns().length}`, none);
    expect(Array.isArray(none)).toBe(true);
  });

  it('mending houses and stores that are the same room in several towns', () => {
    const groups = interiorClones();
    log(
      `towns sharing a room: ${cloneCount(groups)}; groups`,
      groups.map((g) => `${g.room} × ${g.towns.length}: ${g.towns.join(', ')}`),
    );
    expect(Array.isArray(groups)).toBe(true);
  });
});
