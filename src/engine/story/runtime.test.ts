import { describe, expect, it } from 'vitest';
import { fixtureStory } from '../../../tests/fixtures/story/fixtureStory';
import { testRng } from '../../../tests/fixtures/story/rng';
import { clueId, flagId, type RegionId, rivalId, sceneId, speakerId } from '../../contracts/ids';
import { pendingGlobalChapter, repTier } from './chapters';
import { cmd } from './commands';
import { playthrough } from './playthrough';
import {
  newStoryState,
  type StoryContext,
  StoryEngine,
  type StoryEvent,
  type StoryHost,
  sceneSeenFlag,
  scheduleFits,
} from './runtime';
import { rivalBeatFlag } from './scheduler';

const guide = speakerId('guide');
const ctxAt = (location: RegionId | 'hub' = 'hub', count = 0): StoryContext => ({
  flags: {},
  story: newStoryState(),
  count,
  location,
  index: null,
});
const host = (over: Partial<StoryHost> = {}, events: StoryEvent[] = []): StoryHost => ({
  choose: () => 0,
  battle: () => 'won',
  event: (e) => events.push(e),
  ...over,
});

describe('story runtime', () => {
  const data = fixtureStory(5);
  const engine = StoryEngine.create(data, testRng(1));

  it('runs flag, var, if, choose, clue and regard commands', () => {
    const ctx = ctxAt('hub', 2);
    const said: string[] = [];
    const r = engine.run(
      [
        cmd.setFlag(flagId('hub-a')),
        cmd.varAdd(flagId('hub-n'), 2),
        cmd.varAdd(flagId('hub-n'), 3),
        cmd.if(
          'hub-n == 5 && story-count >= 2',
          [cmd.setFlag(flagId('hub-b'), 7)],
          [cmd.setFlag(flagId('hub-c'))],
        ),
        cmd.choose(['x', 'y'], [[cmd.say(guide, 'first')], [cmd.say(guide, 'second')]]),
        cmd.clue(clueId('a-clue')),
        cmd.clue(clueId('a-clue')),
        cmd.regard(rivalId('alder'), 2),
        cmd.regard(rivalId('alder'), -1),
        cmd.clearFlag(flagId('hub-a')),
        { cmd: 'music', track: 'x' },
      ],
      ctx,
      host({ choose: () => 1, say: (c) => said.push(...c.lines) }),
    );
    expect(r).toBe('ok');
    expect(ctx.flags).toEqual({ 'hub-n': 5, 'hub-b': 7 });
    expect(said).toEqual(['second']);
    expect(ctx.story.clues).toEqual(['a-clue']);
    expect(ctx.story.rivalRegard).toEqual({ alder: 1 });
  });

  it('rejects an out-of-range choice', () => {
    expect(() => engine.run([cmd.choose(['x'])], ctxAt(), host({ choose: () => 3 }))).toThrow(/out of range/);
  });

  it('aborts a scene on a lost battle without a lose branch, and replays it later', () => {
    const ctx = ctxAt('tidewater');
    engine.enterRegion(ctx, 'tidewater', 1);
    engine.playScene(ctx, sceneId('tidewater-arrival'), host());
    expect(engine.playScene(ctx, sceneId('tidewater-hall-1'), host({ battle: () => 'lost' }))).toBe(
      'aborted',
    );
    expect(engine.isSeen(ctx, sceneId('tidewater-hall-1'))).toBe(false);
    expect(engine.playScene(ctx, sceneId('tidewater-hall-1'), host())).toBe('played');
    expect(engine.playScene(ctx, sceneId('tidewater-hall-1'), host())).toBe('skipped');
    const lose = engine.run(
      [cmd.battle('x', [], [cmd.setFlag(flagId('hub-lost'))])],
      ctx,
      host({ battle: () => 'lost' }),
    );
    expect(lose).toBe('ok');
    expect(ctx.flags['hub-lost' as never]).toBe(true);
  });

  it('fills rival slots from the schedule and records the beat index', () => {
    const ctx = ctxAt();
    const events: StoryEvent[] = [];
    engine.enterRegion(ctx, 'canopy', 2);
    const expected = engine.schedule.beats.filter((b) => b.index === 2 && b.slot === 'arrival');
    // Earlier beats are the gates of later ones; play them as if at index 1.
    for (const b of expected) {
      ctx.flags[flagId(`rival-${b.rivalId}-met`)] = true;
      for (let k = 1; k < b.beat; k++) ctx.flags[rivalBeatFlag(b.rivalId, k as 1 | 2)] = 1;
    }
    engine.playScene(ctx, sceneId('canopy-arrival'), host({}, events));
    const beats = events.filter((e) => e.k === 'beat');
    expect(beats.map((b) => [b.rivalId, b.beat, b.regionId])).toEqual(
      expected.map((b) => [b.rivalId, b.beat, 'canopy']),
    );
    for (const b of expected) expect(ctx.flags[rivalBeatFlag(b.rivalId, b.beat)]).toBe(2);
  });

  it('opens rival slots only in standard regions', () => {
    const ctx = ctxAt();
    engine.enterRegion(ctx, 'sky-shelf', 4);
    expect(ctx.index).toBeNull();
    const events: StoryEvent[] = [];
    engine.run([cmd.rivalSlot('arrival')], ctx, host({}, events));
    expect(events).toEqual([]);
  });

  it('plays count-keyed chapters once, in order, on hub entry', () => {
    const ctx = ctxAt('hub', 0);
    const events: StoryEvent[] = [];
    engine.enterHub(ctx, host({}, events));
    expect(events.filter((e) => e.k === 'chapter')).toEqual([{ k: 'chapter', chapter: 0, count: 0 }]);
    ctx.count = 2; // a skipped hub visit: both chapters play, in order
    engine.enterHub(ctx, host({}, events));
    engine.enterHub(ctx, host({}, events));
    expect(ctx.story.chaptersSeen).toEqual([0, 1, 2]);
    expect(ctx.flags[sceneSeenFlag(sceneId('hub-chapter-2'))]).toBe(true);
    expect(pendingGlobalChapter(data.chapters, ctx.story, 2)).toBeNull();
    expect(pendingGlobalChapter(data.chapters, ctx.story, 3)?.chapter).toBe(3);
  });

  it('maps counts to reputation tiers', () => {
    expect([0, 1, 2, 3, 4, 5, 8].map(repTier)).toEqual([
      'newcomer',
      'newcomer',
      'known',
      'known',
      'renowned',
      'renowned',
      'renowned',
    ]);
  });

  it('pins beats from saved flags when the engine is rebuilt', () => {
    const run = playthrough(engine, [...data.standardRegions]);
    const rebuilt = StoryEngine.create(data, testRng(12345), run.context.flags);
    expect(rebuilt.schedule).toEqual(engine.schedule);
  });

  it('keeps the schedule in the story slice and reuses it on a rebuild', () => {
    const story = newStoryState();
    const first = StoryEngine.create(data, testRng(4), {}, story);
    expect(story.rivalSchedule).toEqual(first.schedule);
    const saved = JSON.parse(JSON.stringify(story));
    // A different stream would schedule differently; the stored schedule wins.
    const again = StoryEngine.create(data, testRng(999), {}, saved);
    expect(again.schedule).toEqual(first.schedule);
    expect(scheduleFits(first.schedule, data)).toBe(true);
    expect(scheduleFits({ ...first.schedule, indexCount: 99 }, data)).toBe(false);
    // An older story slice without a schedule gets one.
    const old = newStoryState();
    expect(old.rivalSchedule).toBeUndefined();
    StoryEngine.create(data, testRng(4), {}, old);
    expect(old.rivalSchedule).toEqual(first.schedule);
  });

  it('reports a stuck region with its objective', () => {
    const broken = {
      ...data,
      scenes: data.scenes.map((s) =>
        s.id === 'fjord-hall-2' ? { ...s, when: 'fjord-plot-resolved && false' } : s,
      ),
    };
    const run = playthrough(StoryEngine.create(broken, testRng(1)), [
      'tidewater',
      'fjord',
      'terrace',
      'starwell',
      'canopy',
    ]);
    expect(run.reachedEpilogue).toBe(false);
    expect(run.stuck).toEqual(
      expect.objectContaining({ where: 'fjord', objective: expect.objectContaining({ id: 'fjord-story' }) }),
    );
  });

  it('reports chapter scenes whose gate failed', () => {
    const broken = {
      ...data,
      scenes: data.scenes.map((s) => (s.id === 'hub-chapter-4' ? { ...s, when: 'false' } : s)),
    };
    const run = playthrough(StoryEngine.create(broken, testRng(1)), [...data.standardRegions]);
    expect(run.chapterScenesUnplayed).toEqual(['hub-chapter-4']);
  });

  it('rejects an order that is not a permutation of the standard regions', () => {
    expect(() => playthrough(engine, ['tidewater', 'tidewater', 'terrace', 'starwell', 'fjord'])).toThrow(
      /each standard region/,
    );
  });
});
