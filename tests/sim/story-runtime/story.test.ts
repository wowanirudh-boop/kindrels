/**
 * The game's story runtime (track I7 acceptance), headless: the assembled story data, chapter
 * progression across three regions in two different orders, a rival slot filled on the world's
 * interpreter in a non-Tidewater region, and the epilogue reached from a generated late save.
 * The scripts run on the world's interpreter with the game's triggers and commands, as the
 * browser plays them.
 */
import { describe, expect, test } from 'vitest';
import { CAST } from '../../../content/story/cast';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { RegionId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import { type EventRuntime, ScriptEngine } from '../../../src/engine/script';
import { lintDialogue, lintStory, rivalBeatFlag, sayBoxes, walkScript } from '../../../src/engine/story';
import { startExpedition } from '../../../src/engine/world/travel';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { registerSliceStory } from '../../../src/game/slice/story';
import {
  advanceStory,
  CHAPTER_SEEN_COMMAND,
  EPILOGUE_DONE_FLAG,
  GameStory,
  GLOBAL_COMPLETE_FLAG,
  gameStoryData,
  gameStoryTriggers,
  OPEN_ENDGAME_COMMAND,
  OPEN_WORLD_ARENA_COMMAND,
  registerHeadlessStage,
} from '../../../src/game/story';
import { createMemoryStorage } from '../../../src/platform/storage';

interface Log {
  said: string[];
  commands: string[];
}

function fakeRuntime(log: Log): EventRuntime {
  const none = async () => {};
  return {
    say: async (speaker, lines) => {
      log.said.push(`${speaker ?? ''}: ${lines.join(' ')}`);
    },
    choose: async () => 0,
    battle: async () => 'won',
    wildBattle: async () => 'won',
    give: () => {},
    take: () => true,
    moveActor: none,
    face: () => {},
    camera: none,
    fade: none,
    wait: none,
    emote: none,
    music: () => {},
    sfx: () => {},
    warp: none,
    setRespawn: () => {},
    heal: none,
    shop: none,
    cutscene: none,
  };
}

/** The world's interpreter with every region's story triggers and the story runtime. */
function worldFor(g: SliceGame, log: Log): { scripts: ScriptEngine; story: GameStory } {
  const story = new GameStory(g);
  const scripts = new ScriptEngine({
    runtime: fakeRuntime(log),
    flags: g.flags.get(),
    quests: {},
    triggers: gameStoryTriggers(),
  });
  registerSliceStory(scripts, g, { rivalSlot: (c, api) => story.rivalSlot(c, api) });
  registerHeadlessStage(scripts);
  scripts.registerCommand(CHAPTER_SEEN_COMMAND, (c) => story.chapterSeen(c));
  for (const name of [OPEN_WORLD_ARENA_COMMAND, OPEN_ENDGAME_COMMAND])
    scripts.registerCommand(name, () => {
      log.commands.push(name);
    });
  story.sync();
  return { scripts, story };
}

const newGame = (seed: number) => SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed);
const flag = (g: SliceGame, id: string) => g.flags.get()[id as never];

describe('the assembled story data', () => {
  const data = gameStoryData();

  test('has every region, chapters 0–9, fifteen rival beats and an epilogue', () => {
    expect(data.regions).toHaveLength(8);
    expect(data.chapters.map((c) => c.chapter)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(data.rivalBeats).toHaveLength(15);
    expect(data.scenes.some((s) => s.id === data.epilogueSceneId)).toBe(true);
  });

  test('passes the story lint (no duplicate or dangling scenes)', () => {
    const errors = lintStory(data).filter((i) => ['duplicate', 'missing'].some((r) => i.rule.includes(r)));
    expect(errors).toEqual([]);
  });

  test('every placeholder line keeps the box budget and the tone rules', () => {
    const placeholder = data.scenes.filter(
      (s) => s.id.startsWith('rival-') || /^hub-chapter-[1-9]/.test(s.id) || s.id === 'hub-epilogue',
    );
    expect(placeholder.length).toBeGreaterThan(20);
    for (const s of placeholder) {
      const issues = lintDialogue(
        sayBoxes(s.script).map((b) => b.lines),
        { banned: STORY_BANNED_WORDS },
      );
      expect(issues, s.id).toEqual([]);
    }
    // Every speaker is the narrator or a cast member.
    const ids = new Set(CAST.map((c) => c.id as string));
    for (const s of placeholder)
      walkScript(s.script, (c: EventCmd) => {
        if (c.cmd === 'say') expect(c.speaker === 'narrator' || ids.has(String(c.speaker)), s.id).toBe(true);
      });
  });
});

describe('chapter progression', () => {
  const orders: RegionId[][] = [
    ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy'],
    ['canopy', 'fjord', 'starwell', 'terrace', 'tidewater'],
  ] as RegionId[][];

  for (const order of orders)
    test(`three regions in the order ${order.slice(0, 3).join(', ')}`, async () => {
      const g = newGame(41);
      const report = advanceStory(g, { count: 3, standardOrder: order, finalHub: false });
      expect(report.order).toEqual(order.slice(0, 3));
      for (const r of order.slice(0, 3)) expect(g.world.get().regions[r]?.status).toBe('complete');
      // Chapters 1 and 2 played between expeditions; chapter 3 waits for the hub entry.
      expect(g.story().chaptersSeen).toEqual([0, 1, 2]);
      const log: Log = { said: [], commands: [] };
      const { scripts, story } = worldFor(g, log);
      expect(story.count()).toBe(3);
      expect(flag(g, 'story-count')).toBe(3);
      expect(story.dueChapters()).toEqual([3]);
      const hub = story.hubScript();
      expect(hub).not.toBeNull();
      expect(await scripts.run(hub as EventCmd[], { region: 'hub' })).toBe('done');
      expect(g.story().chaptersSeen).toEqual([0, 1, 2, 3]);
      expect(flag(g, 'hub-chapter-3-done')).toBe(true);
      expect(log.said.some((l) => l.includes('Chapter 3'))).toBe(true);
      // Nothing else is due until another region completes.
      expect(story.hubScript()).toBeNull();
      // The first three rival beats played at their indices, never in the same region twice.
      for (const b of report.beats) expect(b.index).toBeLessThanOrEqual(3);
      expect(report.beats.length).toBe(9);
    });
});

describe('rival slots', () => {
  test('a slot in a non-Tidewater region plays the scheduled beat on the world interpreter', async () => {
    const g = newGame(5);
    advanceStory(g, { count: 0 });
    const log: Log = { said: [], commands: [] };
    const { scripts, story } = worldFor(g, log);
    // The schedule's index-1 arrival beat.
    const first = story.schedule().beats.find((b) => b.index === 1 && b.slot === 'arrival');
    expect(first).toBeDefined();
    if (!first) return;
    g.world.set(startExpedition(g.world.get(), 'terrace' as RegionId));
    expect(story.index()).toBe(1);
    expect(story.pendingBeats('arrival').map((b) => b.rivalId)).toContain(first.rivalId);
    scripts.enterArea('stepvale');
    await scripts.idle();
    expect(flag(g, 'terrace-arrival-seen')).toBe(true);
    expect(flag(g, rivalBeatFlag(first.rivalId, first.beat))).toBe(1);
    expect(flag(g, `rival-${first.rivalId}-beat-1-seen`)).toBe(true);
    const name = CAST.find((c) => (c.id as string) === first.rivalId)?.name as string;
    expect(log.said.some((l) => l.startsWith(`${name}:`))).toBe(true);
    expect(g.story().rivalRegard[first.rivalId]).toBeGreaterThanOrEqual(1);
    // The slot never plays twice.
    expect(story.pendingBeats('arrival')).toEqual([]);
    // The schedule is stored in the save and reused.
    expect(g.story().rivalSchedule).toEqual(story.schedule());
    expect(new GameStory(g).schedule()).toEqual(story.schedule());
  });
});

describe('finale and epilogue', () => {
  test('a generated late save reaches the World Arena, then the epilogue and the endgame', async () => {
    const g = newGame(2026);
    const report = advanceStory(g, { count: 8 });
    expect(report.order).toHaveLength(8);
    expect(g.story().chaptersSeen).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(flag(g, 'first-wilds-firstborn')).toBe(true);
    expect(flag(g, 'hub-chapter-9-done')).toBe(true);
    expect(report.beats).toHaveLength(15);
    const log: Log = { said: [], commands: [] };
    const { scripts, story } = worldFor(g, log);
    // Before the global championship the epilogue waits.
    expect(story.hubScript()).toBeNull();
    const f = g.flags.get() as Record<string, boolean>;
    f[GLOBAL_COMPLETE_FLAG] = true;
    const hub = story.hubScript();
    expect(hub).not.toBeNull();
    expect(await scripts.run(hub as EventCmd[], { region: 'hub' })).toBe('done');
    expect(flag(g, EPILOGUE_DONE_FLAG)).toBe(true);
    expect(flag(g, 'hub-epilogue-seen')).toBe(true);
    expect(log.commands).toEqual([OPEN_ENDGAME_COMMAND]);
    expect(log.said.at(-1)).toContain('What will you look for next?');
    expect(story.hubScript()).toBeNull();
  });
});
