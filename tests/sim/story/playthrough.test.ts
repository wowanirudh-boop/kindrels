/**
 * The game's story data, with the bible's five rivals (owner answer M3 b), through the
 * engine's acceptance checks: it lints clean, every one of the 120 standard-region orders
 * reaches the epilogue, every rival plays beats 1–3 once each, and every beat plays inside
 * the window the bible lets its writers rely on (arc.ts `BEAT_WINDOWS`).
 */
import { describe, expect, it } from 'vitest';
import { BEAT_WINDOWS } from '../../../content/story/arc';
import { RIVAL_COUNT, RIVAL_ROSTER } from '../../../content/story/rivals';
import { STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import { lintStory, playthrough, StoryEngine } from '../../../src/engine/story';
import { permutations } from '../../fixtures/story/fixtureStory';
import { testRng } from '../../fixtures/story/rng';
import { stubStory } from './stubStory';

const SEEDS = [1, 7, 42, 20261207];

describe('the story data with the bible’s roster', () => {
  const data = stubStory();
  const orders = permutations([...STANDARD_REGION_IDS]);

  it('has five rivals', () => {
    expect(RIVAL_ROSTER).toHaveLength(RIVAL_COUNT);
    expect(RIVAL_COUNT).toBe(5);
    expect(data.rivals).toEqual(RIVAL_ROSTER);
  });

  it('lints clean', () => {
    expect(lintStory(data)).toEqual([]);
  });

  it.each(SEEDS)('plays all 120 orders to the epilogue, beats inside their windows (seed %i)', (seed) => {
    expect(orders).toHaveLength(120);
    const engine = StoryEngine.create(data, testRng(seed));
    for (const order of orders) {
      const run = playthrough(engine, order);
      const label = `${seed}: ${order.join(' ')}`;
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(run.chapterScenesUnplayed, label).toEqual([]);

      const chapterAt = new Map<number, number>();
      run.events.forEach((e, i) => {
        if (e.k === 'chapter') chapterAt.set(e.chapter, i);
      });
      for (const r of RIVAL_ROSTER) {
        const mine = run.events
          .map((e, i) => ({ e, i }))
          .filter((x) => x.e.k === 'beat' && x.e.rivalId === r);
        expect(
          mine.map((x) => (x.e.k === 'beat' ? x.e.beat : 0)),
          `${label}: ${r}`,
        ).toEqual([1, 2, 3]);
        for (const { e, i } of mine) {
          if (e.k !== 'beat') continue;
          const w = BEAT_WINDOWS[e.beat];
          expect(chapterAt.get(w.after), `${label}: ${r} beat ${e.beat} after ${w.after}`).toBeLessThan(i);
          expect(chapterAt.get(w.before), `${label}: ${r} beat ${e.beat} before ${w.before}`).toBeGreaterThan(
            i,
          );
        }
      }
    }
  });

  it('puts three rivals in every standard expedition', () => {
    for (const seed of SEEDS) {
      const engine = StoryEngine.create(data, testRng(seed));
      for (let i = 1; i <= STANDARD_REGION_IDS.length; i++)
        expect(engine.schedule.beats.filter((b) => b.index === i)).toHaveLength(3);
    }
  });
});
