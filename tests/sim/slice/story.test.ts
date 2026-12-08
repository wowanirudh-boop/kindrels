/**
 * Chapter 0 and the first-partner offer, headless (track I5 acceptance): a new game plays
 * chapter 0 with an empty party, no battle starts before a partner, Tidewater's arrival offers
 * the three starters, the party is one, and a wild battle follows. The scripts run on the
 * world's interpreter with the slice's triggers and commands, as the browser plays them.
 */
import { describe, expect, test } from 'vitest';
import { CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import type { FormId } from '../../../src/contracts/ids';
import { createSaveSystem } from '../../../src/engine/save';
import { type EventRuntime, ScriptEngine } from '../../../src/engine/script';
import { campaignTrainerTriggers, placedTrainers } from '../../../src/game/campaign/trainers';
import {
  createSliceSaveSystem,
  NO_PARTNER_LINE,
  SLICE_GAME_VERSION,
  SLICE_SAVE_SLOT,
  SLICE_SLICES,
  SliceGame,
  STARTER_FLAG,
  STARTER_FORMS,
} from '../../../src/game/slice/game';
import { STORY_SLICE } from '../../../src/game/slice/slices';
import {
  BRIDGE_CAPTIONS,
  CHAPTER_0_DONE,
  chapter0Pending,
  chapter0RestScript,
  chapter0Script,
  registerSliceStory,
  STARTER_PROMPT,
  sliceStoryTriggers,
} from '../../../src/game/slice/story';
import { SLICE_TRIGGERS } from '../../../src/game/slice/world';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play, wild, wildRequest } from './helpers';

interface Log {
  said: string[];
  battles: string[];
  prompts: string[];
}

/** A world runtime that records lines and picks `pick(options)` at every choice. */
function fakeRuntime(log: Log, pick: (options: readonly string[]) => number = () => 0): EventRuntime {
  const none = async () => {};
  return {
    say: async (speaker, lines) => {
      log.said.push(`${speaker ?? ''}: ${lines.join(' ')}`);
    },
    choose: async (_speaker, lines, options) => {
      log.prompts.push(lines.join(' '));
      return pick(options);
    },
    battle: async (r) => {
      log.battles.push(r.trainerId);
      return 'won';
    },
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

function scriptsFor(g: SliceGame, log: Log, pick?: (options: readonly string[]) => number): ScriptEngine {
  const scripts = new ScriptEngine({
    runtime: fakeRuntime(log, pick),
    flags: g.flags.get(),
    quests: {},
    triggers: [...SLICE_TRIGGERS, ...campaignTrainerTriggers(), ...sliceStoryTriggers()] as never,
  });
  registerSliceStory(scripts, g);
  return scripts;
}

const flag = (g: SliceGame, id: string) => g.flags.get()[id as never];

describe('chapter 0 and the first partner', () => {
  test('new game → chapter 0 (no Kindrel) → Tidewater offer → party of one → wild battle', async () => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const g = SliceGame.create(system, 7, { now: () => 1_700_000_000_000 });
    const log: Log = { said: [], battles: [], prompts: [] };
    const dripseed = STARTER_FORMS[1] as FormId;
    const scripts = scriptsFor(g, log, (options) =>
      options.length === STARTER_FORMS.length && options.some((o) => o.startsWith('Dripseed'))
        ? options.findIndex((o) => o.startsWith('Dripseed'))
        : 0,
    );

    // No battle before a partner: wild grass and trainers leave the player be.
    expect(g.battleBlocked()).toBe(NO_PARTNER_LINE);
    expect(() => g.prepare(wildRequest(wild('stiltsprout', 3)))).toThrow();
    // A Tidewater route trainer (track I6: the region's T24 trainers replaced Wren and Pell).
    const routeTrainer = placedTrainers().find((t) => t.region === 'tidewater' && t.def.role === 'route');
    if (!routeTrainer) throw new Error('no Tidewater route trainer placed');
    scripts.interact(routeTrainer.placement.areaId, routeTrainer.def.id);
    await scripts.idle();
    expect(log.battles).toEqual([]);
    expect(log.said.at(-1)).toContain('No partner yet');

    // Chapter 0's opening (track STORY1): the bridge captions, the professor, and the first
    // partner, chosen early, on campus.
    expect(chapter0Pending(g)).toBe(true);
    expect(await scripts.run(chapter0Script(), { region: 'hub' })).toBe('done');
    expect(log.said.some((l) => l.includes(BRIDGE_CAPTIONS[0]))).toBe(true);
    expect(log.prompts).toContain(STARTER_PROMPT);
    expect(g.party().map((k) => k.formId)).toEqual([dripseed]);
    expect(g.party()[0]?.level).toBe(5);
    expect(g.party()[0]?.capture.method).toBe('starter');
    expect(flag(g, STARTER_FLAG)).toBe(true);
    expect(g.battleBlocked()).toBeNull();
    expect(chapter0Pending(g)).toBe(false);
    expect(flag(g, CHAPTER_0_DONE)).not.toBe(true);

    // After the practice catch (Theo runs the rest): the classmates and the plan.
    expect(await scripts.run(chapter0RestScript(), { region: 'hub' })).toBe('done');
    expect(flag(g, CHAPTER_0_DONE)).toBe(true);
    for (const s of CHAPTER_0_SCENES) expect(flag(g, `${s.id}-seen`), s.id).toBe(true);
    expect(g.story().chaptersSeen).toEqual([0]);
    // The rivals scene's last choice (option 0) raises Nadia's regard.
    expect(g.story().rivalRegard).toEqual({ nadia: 1 });

    // The first booking records the region the partner counts as caught in (owner question m1).
    g.settleFirstRegion('tidewater' as never);
    expect(g.party()[0]?.capture.regionId).toBe('tidewater');

    // Tidewater: the arrival plays, and no second offer comes.
    const prompts = log.prompts.length;
    scripts.enterArea('cradlewater');
    await scripts.idle();
    expect(log.prompts).toHaveLength(prompts);
    expect(flag(g, 'tidewater-arrived')).toBe(true);
    expect(g.party()).toHaveLength(1);

    // The trainer now battles, and a wild battle runs.
    scripts.interact(routeTrainer.placement.areaId, routeTrainer.def.id);
    await scripts.idle();
    expect(log.battles).toEqual([routeTrainer.def.id]);
    const p = g.prepare(wildRequest(wild('stiltsprout', 3)));
    const after = g.afterBattle(p, play(p));
    expect(['won', 'lost']).toContain(after.end);

    // The story slice survives a save and a load.
    await g.saveTo();
    const loaded = await SliceGame.load(system, SLICE_SAVE_SLOT);
    expect(loaded?.story()).toEqual(g.story());
    expect(loaded?.hasStarter()).toBe(true);
  });

  test('a reload part way through chapter 0 resumes at the next scene', async () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 3);
    const f = g.flags.get() as Record<string, boolean | number>;
    const [first, second] = CHAPTER_0_SCENES;
    if (!first || !second) throw new Error('chapter 0 has scenes');
    f[`${first.id}-seen`] = true;
    f[`${second.id}-seen`] = true;
    const log: Log = { said: [], battles: [], prompts: [] };
    const scripts = scriptsFor(g, log);
    await scripts.run(chapter0Script(), { region: 'hub' });
    await scripts.run(chapter0RestScript(), { region: 'hub' });
    // The opening and the classmates are not heard again; the plan is.
    expect(log.said.some((l) => l.includes(BRIDGE_CAPTIONS[0]))).toBe(false);
    expect(log.said.some((l) => l.includes('Margo Ashdown. I teach'))).toBe(false);
    expect(log.said.some((l) => l.includes('I don’t lose'))).toBe(false);
    expect(log.said.some((l) => l.includes('travel desk'))).toBe(true);
    expect(flag(g, CHAPTER_0_DONE)).toBe(true);
  });

  test('an I4 save with a starter loads and skips chapter 0 and the offer', async () => {
    const storage = createMemoryStorage();
    // An I4 save: the same slices without `story`, with the starter from the old title screen.
    const i4 = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 11);
    i4.chooseStarter(STARTER_FORMS[0] as FormId);
    const oldSlices = SLICE_SLICES.filter((s) => s.key !== STORY_SLICE.key);
    const old = createSaveSystem({ storage, slices: [...oldSlices], gameVersion: SLICE_GAME_VERSION });
    const save = old.newGame(11);
    for (const s of oldSlices) old.handle(save, s as never).set(i4.system.handle(i4.save, s as never).get());
    await old.save(SLICE_SAVE_SLOT, save, new Date(0).toISOString());

    const g = await SliceGame.load(createSliceSaveSystem(storage), SLICE_SAVE_SLOT);
    if (!g) throw new Error('the I4 save did not load');
    expect(g.party()).toHaveLength(1);
    expect(g.story()).toEqual({ clues: [], chaptersSeen: [], rivalRegard: {} });
    expect(chapter0Pending(g)).toBe(false);

    const log: Log = { said: [], battles: [], prompts: [] };
    const scripts = scriptsFor(g, log);
    scripts.enterArea('cradlewater');
    await scripts.idle();
    expect(log.prompts).not.toContain(STARTER_PROMPT);
    expect(g.party()).toHaveLength(1);
    expect(flag(g, 'tidewater-arrived')).toBe(true);
  });
});
