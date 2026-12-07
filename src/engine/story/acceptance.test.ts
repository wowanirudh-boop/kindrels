/**
 * S1 acceptance (story draft §6, generalised to rosters of 3, 5 and 7 rivals): all 120
 * standard-region orders, the D8-shaped ordering constraint, the stub playthrough, flag
 * integrity, cross-region isolation and determinism.
 */
import { describe, expect, it } from 'vitest';
import {
  fixtureStory,
  LEAVER_CHAPTER,
  LEAVER_POSITION,
  permutations,
  ROSTER_SIZES,
} from '../../../tests/fixtures/story/fixtureStory';
import { testRng } from '../../../tests/fixtures/story/rng';
import type { RegionId } from '../../contracts/ids';
import { lintStory } from './lint';
import { playthrough } from './playthrough';
import { StoryEngine } from './runtime';

const SEEDS = [1, 42, 20261207];

describe.each(ROSTER_SIZES)('story logic with %i rivals', (size) => {
  const data = fixtureStory(size);
  const orders = permutations(data.standardRegions);
  const leaver = data.rivals[LEAVER_POSITION];

  it('lints clean: every flag read is set and no standard region reads another', () => {
    expect(lintStory(data)).toEqual([]);
  });

  it.each(SEEDS)('plays all 120 orders to the epilogue (seed %i)', (seed) => {
    expect(orders).toHaveLength(120);
    const engine = StoryEngine.create(data, testRng(seed));
    for (const order of orders) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(run.chapterScenesUnplayed, label).toEqual([]);
      expect(engine.objective(run.context), label).toBeNull();

      // Every rival hits beats 1–3 exactly once, in order, each in a standard region.
      const beats = run.events.filter((e) => e.k === 'beat');
      for (const r of data.rivals) {
        const mine = beats.filter((b) => b.rivalId === r);
        expect(
          mine.map((b) => b.beat),
          `${label}: ${r}`,
        ).toEqual([1, 2, 3]);
        expect(new Set(mine.map((b) => b.index)).size).toBe(3);
      }
      expect(beats).toHaveLength(3 * size);

      // The D8 shape: the leaver's beat 3 plays before chapter 3 opens.
      const beat3 = run.events.findIndex((e) => e.k === 'beat' && e.rivalId === leaver && e.beat === 3);
      const chapter = run.events.findIndex((e) => e.k === 'chapter' && e.chapter === LEAVER_CHAPTER);
      expect(beat3, label).toBeGreaterThanOrEqual(0);
      expect(chapter, label).toBeGreaterThan(beat3);

      // Chapters open in order, each at its count.
      const chapters = run.events.filter((e) => e.k === 'chapter');
      expect(chapters.map((c) => c.chapter)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (const c of chapters) {
        const def = data.chapters.find((d) => d.chapter === c.chapter);
        if (def?.atCount !== undefined) expect(c.count).toBe(def.atCount);
      }
      expect(run.context.story.clues).toHaveLength(data.standardRegions.length);
    }
  });

  it('places each beat in the region played at its scheduled index', () => {
    const engine = StoryEngine.create(data, testRng(7));
    for (const order of orders.slice(0, 24)) {
      const run = playthrough(engine, order);
      const regionAt = (i: number): RegionId => order[i - 1] as RegionId;
      for (const e of run.events)
        if (e.k === 'beat') {
          const sched = engine.schedule.beats.find((b) => b.rivalId === e.rivalId && b.beat === e.beat);
          expect(sched?.index).toBe(e.index);
          expect(e.regionId).toBe(regionAt(e.index));
        }
    }
  });

  it('is deterministic: the same data and seed give the same schedule and run', () => {
    const a = StoryEngine.create(data, testRng(99));
    const b = StoryEngine.create(fixtureStory(size), testRng(99));
    expect(b.schedule).toEqual(a.schedule);
    const order = orders[57] as RegionId[];
    expect(playthrough(b, order).events).toEqual(playthrough(a, order).events);
  });

  it('spreads beats evenly over the expeditions', () => {
    const engine = StoryEngine.create(data, testRng(3));
    const loads = [1, 2, 3, 4, 5].map((i) => engine.schedule.beats.filter((b) => b.index === i).length);
    expect(Math.max(...loads) - Math.min(...loads)).toBeLessThanOrEqual(1);
  });
});
