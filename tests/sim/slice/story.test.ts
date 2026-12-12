/**
 * Chapter 0 and the regional welcome, headless (track I5 acceptance, reworked for owner direction
 * v0.63): a new game plays chapter 0 with an empty party and no Kindrel, no battle starts before
 * a partner, Tidewater's arrival plays without its old offer, and the regional welcome gives the
 * region's own first partner (caught there), a practice catch with refilled orbs, five orbs and
 * the first goal. The scripts run on the world's interpreter with the slice's triggers and
 * commands, as the browser plays them.
 */
import { describe, expect, test } from 'vitest';
import { CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { WELCOME, WELCOME_ORBS } from '../../../content/story/welcome';
import type { FormId, RegionId } from '../../../src/contracts/ids';
import type { WildEncounter } from '../../../src/contracts/world';
import { createSaveSystem } from '../../../src/engine/save';
import { type EventRuntime, ScriptEngine } from '../../../src/engine/script';
import { regionPack, regionStarters } from '../../../src/game/campaign/regions';
import { campaignTrainerTriggers, placedTrainers } from '../../../src/game/campaign/trainers';
import {
  createSliceSaveSystem,
  NO_PARTNER_LINE,
  regionStarterFlag,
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
  chapter0Script,
  registerSliceStory,
  sliceStoryTriggers,
  starterLabel,
} from '../../../src/game/slice/story';
import {
  PRACTICE_ORBS,
  practiceDoneFlag,
  registerWelcome,
  WELCOME_COMMAND,
  WELCOME_ORB,
  welcomeDoneFlag,
  welcomePending,
} from '../../../src/game/slice/welcome';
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

type Outcome = 'won' | 'lost' | 'caught' | 'fled';

/**
 * The slice's scripts with the welcome registered: `outcomes` are the practice battles' results
 * in turn (then 'caught'); every practice battle is recorded with the orbs in the bag.
 */
function scriptsFor(
  g: SliceGame,
  log: Log,
  pick?: (options: readonly string[]) => number,
  outcomes: Outcome[] = [],
  practice: { enc: WildEncounter; orbs: number }[] = [],
): ScriptEngine {
  const runtime = fakeRuntime(log, pick);
  const scripts = new ScriptEngine({
    runtime,
    flags: g.flags.get(),
    quests: {},
    triggers: [...SLICE_TRIGGERS, ...campaignTrainerTriggers(), ...sliceStoryTriggers()] as never,
  });
  registerSliceStory(scripts, g);
  registerWelcome({
    systems: {
      scripts,
      requestSave: () => 'now',
      wildBattle: async (enc) => {
        practice.push({ enc, orbs: g.items()[WELCOME_ORB] ?? 0 });
        // Throwing orbs uses them up, as the battle would.
        g.setItems({ ...g.items(), [WELCOME_ORB]: 0 });
        return outcomes.shift() ?? 'caught';
      },
    },
    game: g,
    ui: { say: runtime.say, choose: (sp, lines, options) => runtime.choose(sp, lines, options) },
    tip: () => {},
    offer: () => {},
    areaName: (id) => id,
    here: () => 'cradlewater',
  });
  return scripts;
}

const flag = (g: SliceGame, id: string) => g.flags.get()[id as never];
const TIDEWATER = 'tidewater' as RegionId;
const TERRACE = 'terrace' as RegionId;

/** Picks the starter labelled `name` when the starters are offered, else option 0. */
const picking =
  (g: SliceGame, region: RegionId, i: number) =>
  (options: readonly string[]): number => {
    const labels = regionStarters(region).choices.map((id) => starterLabel(g, id));
    return options.length === labels.length && options.every((o, k) => o === labels[k]) ? i : 0;
  };

describe('chapter 0 gives no Kindrel', () => {
  test('new game → chapter 0 (no Kindrel, no offer) → the arrival plays without an offer', async () => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const g = SliceGame.create(system, 7, { now: () => 1_700_000_000_000 });
    const log: Log = { said: [], battles: [], prompts: [] };
    const scripts = scriptsFor(g, log);

    // No battle before a partner: wild grass and trainers leave the player be.
    expect(g.battleBlocked()).toBe(NO_PARTNER_LINE);
    expect(() => g.prepare(wildRequest(wild('stiltsprout', 3)))).toThrow();
    const routeTrainer = placedTrainers().find((t) => t.region === 'tidewater' && t.def.role === 'route');
    if (!routeTrainer) throw new Error('no Tidewater route trainer placed');
    scripts.interact(routeTrainer.placement.areaId, routeTrainer.def.id);
    await scripts.idle();
    expect(log.battles).toEqual([]);
    expect(log.said.at(-1)).toContain('No partner yet');

    // Chapter 0 plays its three scenes back to back; nobody is offered and nobody joins.
    expect(chapter0Pending(g)).toBe(true);
    expect(await scripts.run(chapter0Script(), { region: 'hub' })).toBe('done');
    expect(log.said.some((l) => l.includes(BRIDGE_CAPTIONS[0]))).toBe(true);
    expect(log.said.some((l) => l.includes('waits where you arrive'))).toBe(true);
    expect(g.party()).toEqual([]);
    expect(flag(g, STARTER_FLAG)).not.toBe(true);
    expect(flag(g, CHAPTER_0_DONE)).toBe(true);
    for (const s of CHAPTER_0_SCENES) expect(flag(g, `${s.id}-seen`), s.id).toBe(true);
    expect(g.story().chaptersSeen).toEqual([0]);
    // The rivals scene's last choice (option 0) raises Nadia's regard.
    expect(g.story().rivalRegard).toEqual({ nadia: 1 });
    expect(chapter0Pending(g)).toBe(false);
    expect(g.battleBlocked()).toBe(NO_PARTNER_LINE);

    // Tidewater's arrival plays, with no offer of its own.
    const asked = log.prompts.length;
    scripts.enterArea('cradlewater');
    await scripts.idle();
    expect(log.prompts.slice(asked).some((p) => p.includes('partner'))).toBe(false);
    expect(log.said.some((l) => l.includes('It chose you back'))).toBe(false);
    expect(flag(g, 'tidewater-arrived')).toBe(true);
    expect(g.party()).toHaveLength(0);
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
    // The opening and the classmates are not heard again; the plan is.
    expect(log.said.some((l) => l.includes(BRIDGE_CAPTIONS[0]))).toBe(false);
    expect(log.said.some((l) => l.includes('Margo Ashdown. I teach'))).toBe(false);
    expect(log.said.some((l) => l.includes('I don’t lose'))).toBe(false);
    expect(log.said.some((l) => l.includes('travel desk'))).toBe(true);
    expect(flag(g, CHAPTER_0_DONE)).toBe(true);
  });
});

describe('the regional welcome (owner direction v0.63)', () => {
  test('first arrival: the region’s own partner, a practice that cannot dead-end, orbs, the goal', async () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 9, { now: () => 1 });
    (g.flags.get() as Record<string, boolean>)[CHAPTER_0_DONE] = true;
    const log: Log = { said: [], battles: [], prompts: [] };
    const practice: { enc: WildEncounter; orbs: number }[] = [];
    const scripts = scriptsFor(g, log, picking(g, TIDEWATER, 1), ['fled', 'won', 'caught'], practice);
    const ownOrbs = g.items()[WELCOME_ORB] ?? 0;
    const hub = String(regionPack(TIDEWATER)?.def.hubArea);

    expect(welcomePending(g, TIDEWATER, hub)).toBe(true);
    expect(await scripts.run([{ cmd: WELCOME_COMMAND, region: TIDEWATER }], { region: TIDEWATER })).toBe(
      'done',
    );

    // The region's own starters were offered, and the pick is recorded as caught here (GDD §3).
    const offer = regionStarters(TIDEWATER);
    expect(log.prompts).toContain(WELCOME.prompt);
    const chosen = offer.choices[1] as FormId;
    const party = g.party();
    expect(party[0]?.formId).toBe(chosen);
    expect(party[0]?.level).toBe(offer.level);
    expect(party[0]?.capture).toMatchObject({ method: 'starter', regionId: TIDEWATER });
    expect(flag(g, STARTER_FLAG)).toBe(true);
    expect(flag(g, regionStarterFlag(TIDEWATER))).toBe(true);
    expect(g.battleBlocked()).toBeNull();

    // Three practice tries (fled, fainted, caught), each with the guide's full set of orbs,
    // on a local wild Kindrel recorded in this region.
    expect(practice.map((p) => p.orbs)).toEqual([PRACTICE_ORBS, PRACTICE_ORBS, PRACTICE_ORBS]);
    expect(practice.every((p) => p.enc.regionId === TIDEWATER)).toBe(true);
    expect(flag(g, practiceDoneFlag(TIDEWATER))).toBe(true);

    // The player's own orbs are untouched by the practice, plus the gift.
    expect(g.items()[WELCOME_ORB]).toBe(ownOrbs + WELCOME_ORBS);
    expect(log.said.some((l) => l.includes('blue roof'))).toBe(true);
    expect(log.said.some((l) => l.includes('red roof'))).toBe(true);
    expect(log.said.some((l) => l.includes('first goal'))).toBe(true);
    expect(flag(g, welcomeDoneFlag(TIDEWATER))).toBe(true);

    // Short: at most about twelve boxes beyond the practice retries (each box two lines at most).
    const retries = 2;
    expect(log.said.length + log.prompts.length - retries).toBeLessThanOrEqual(12);
    expect(log.said.every((l) => l.length < 160)).toBe(true);

    // A second visit skips it.
    expect(welcomePending(g, TIDEWATER, hub)).toBe(false);
    const before = log.said.length + log.prompts.length;
    await scripts.run([{ cmd: WELCOME_COMMAND, region: TIDEWATER }], { region: TIDEWATER });
    expect(log.said.length + log.prompts.length).toBe(before);
  });

  test('a later region offers its own ten; earlier Kindrels stay in the party', async () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 4);
    const first = regionStarters(TIDEWATER).choices[0] as FormId;
    g.chooseStarter(first, TIDEWATER);
    const log: Log = { said: [], battles: [], prompts: [] };
    const scripts = scriptsFor(g, log, picking(g, TERRACE, 2));
    await scripts.run([{ cmd: WELCOME_COMMAND, region: TERRACE }], { region: TERRACE });
    const party = g.party();
    expect(party.map((k) => k.capture.regionId)).toEqual([TIDEWATER, TERRACE]);
    expect(party[1]?.formId).toBe(regionStarters(TERRACE).choices[2]);
    // A seasoned student hears why: the halls take only local Kindrels.
    expect(log.said.some((l) => l.includes('halls'))).toBe(true);
  });

  test('a game closed after the pick resumes at the practice, with no second partner', async () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 5);
    g.chooseStarter(regionStarters(TIDEWATER).choices[0] as FormId, TIDEWATER);
    const log: Log = { said: [], battles: [], prompts: [] };
    const scripts = scriptsFor(g, log);
    expect(welcomePending(g, TIDEWATER, String(regionPack(TIDEWATER)?.def.hubArea))).toBe(true);
    await scripts.run([{ cmd: WELCOME_COMMAND, region: TIDEWATER }], { region: TIDEWATER });
    expect(log.prompts).not.toContain(WELCOME.prompt);
    expect(log.prompts).toContain(WELCOME.practiceAsk);
    expect(g.party()).toHaveLength(1);
    expect(() => g.chooseStarter(regionStarters(TIDEWATER).choices[1] as FormId, TIDEWATER)).toThrow();
  });

  test('an old save with the campus partner skips its first region’s welcome', async () => {
    const storage = createMemoryStorage();
    // An I4 save: the same slices without `story`, with the starter from the old title screen.
    const i4 = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 11);
    i4.chooseStarter(STARTER_FORMS[0] as FormId, TIDEWATER);
    (i4.flags.get() as Record<string, boolean>)[regionStarterFlag(TIDEWATER)] = false;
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
    expect(welcomePending(g, TIDEWATER, 'cradlewater')).toBe(false);
    // Another region still welcomes the player with its own ten.
    expect(welcomePending(g, TERRACE, String(regionPack(TERRACE)?.def.hubArea))).toBe(true);

    const log: Log = { said: [], battles: [], prompts: [] };
    const scripts = scriptsFor(g, log);
    scripts.enterArea('cradlewater');
    await scripts.idle();
    expect(g.party()).toHaveLength(1);
    expect(flag(g, 'tidewater-arrived')).toBe(true);

    // The trainer battles, and a wild battle runs; the story slice survives a save and a load.
    const p = g.prepare(wildRequest(wild('stiltsprout', 3)));
    const after = g.afterBattle(p, play(p));
    expect(['won', 'lost']).toContain(after.end);
    await g.saveTo();
    const loaded = await SliceGame.load(g.system, SLICE_SAVE_SLOT);
    expect(loaded?.hasStarter()).toBe(true);
  });
});
