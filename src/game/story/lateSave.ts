/**
 * Generated saves part way through the story (track I7): for the `&chapter=<n>` and
 * `&endgame=1` test hooks and for the story sims. A region is "played" by the story engine
 * itself, headless: every scene that can play does (battles won, first option chosen, rival
 * slots filled from the save's schedule), the region's championship flag is set, and the
 * region completes as the world completes it (`tryCompleteRegion`). Between regions the hub
 * plays its due chapters, as a hub entry does.
 */
import { CHAPTERS } from '../../../content/story/arc';
import { CHAPTER_0_DONE } from '../../../content/story/hub/chapter0';
import { bandFor, completedRegionCount, levelAt } from '../../contracts/bands';
import type { FlagId, FormId, RegionId, TrainerId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { GlobalChapter, StoryState } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { createKindrel } from '../../engine/progression/kindrel';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import { mintKindrelUid } from '../../engine/save';
import { type StoryContext, type StoryHost, sceneSeenFlag } from '../../engine/story';
import { championshipFlag, startExpedition, tryCompleteRegion } from '../../engine/world/travel';
import { CLASS_OFFER_LATER_FLAG } from '../slice/classOffer';
import { NEW_GAME_POSITION, PLAYER_ID, type SliceGame, STARTER_FLAG, STARTER_FORMS } from '../slice/game';
import { STORY_SLICE } from '../slice/slices';
import { regionStory } from './data';
import { EPILOGUE_DONE_FLAG, GLOBAL_COMPLETE_FLAG } from './hubScenes';
import { GameStory } from './runtime';

/** The region order a generated save plays when none is given: standard, then advanced. */
export const DEFAULT_ORDER: readonly RegionId[] = [
  'tidewater',
  'terrace',
  'starwell',
  'fjord',
  'canopy',
  'sky-shelf',
  'iron-capital',
  'first-wilds',
] as RegionId[];

export interface LateSaveOptions {
  /** Completed regions to reach (0–8). */
  count: number;
  /** The five standard regions in play order (default `DEFAULT_ORDER`). */
  standardOrder?: readonly RegionId[];
  /**
   * Whether the hub plays the chapters due at the final count. False leaves them for the game's
   * own hub entry (the `&chapter=<n>` hook, so the chapter plays on screen).
   */
  finalHub?: boolean;
  /** Party level as a position in the final count's band, per mille (default 700). */
  levelPos?: number;
}

/** What the generator records, for tests. */
export interface LateSaveReport {
  order: RegionId[];
  scenesPlayed: string[];
  beats: { rivalId: string; beat: number; index: number; regionId: string }[];
  chapters: GlobalChapter[];
}

/** A stub host: wins every battle, takes the first option. */
function stubHost(report: LateSaveReport): StoryHost {
  return {
    choose: () => 0,
    battle: () => 'won',
    event: (e) => {
      if (e.k === 'scene') report.scenesPlayed.push(e.sceneId);
      else if (e.k === 'beat')
        report.beats.push({ rivalId: e.rivalId, beat: e.beat, index: e.index, regionId: e.regionId });
      else report.chapters.push(e.chapter);
    },
  };
}

/** The count at which chapter `n` plays (advanced chapters: when their region is entered). */
export function countForChapter(n: number): number {
  const c = CHAPTERS.find((x) => x.chapter === n);
  if (!c) throw new RangeError(`no chapter ${n}`);
  if (c.atCount !== undefined) return c.atCount;
  return 5 + (n - 6);
}

/** Gives the party `n` Kindrels at a level (the starters, as stand-ins). */
function generatedParty(g: SliceGame, level: number): Kindrel[] {
  const rng = createRng(combine32(g.save.seed >>> 0, fnv1a32('late-save:party'))).fork('uid');
  const taken = new Set<string>();
  return STARTER_FORMS.map((formId: FormId) => {
    const uid = mintKindrelUid(rng, taken);
    taken.add(uid);
    return createKindrel(
      {
        uid,
        formId,
        level,
        capture: {
          method: 'starter',
          regionId: 'tidewater' as RegionId,
          gameDay: 0,
          realTime: 0,
          level,
          formId,
          originalTrainer: PLAYER_ID as TrainerId,
        },
      },
      g.db,
    );
  });
}

/**
 * Advances a game's save to `count` completed regions, story included. The game must be at the
 * hub with no expedition under way. Returns what played.
 */
export function advanceStory(g: SliceGame, o: LateSaveOptions): LateSaveReport {
  if (!Number.isInteger(o.count) || o.count < 0 || o.count > 8) throw new RangeError(`count ${o.count}`);
  const order = [...(o.standardOrder ?? DEFAULT_ORDER.slice(0, 5)), ...DEFAULT_ORDER.slice(5)];
  const report: LateSaveReport = { order: [], scenesPlayed: [], beats: [], chapters: [] };
  const story = new GameStory(g);
  const engine = story.engine();
  const host = stubHost(report);
  const storyH = g.system.handle(g.save, STORY_SLICE);
  const flags = g.flags.get() as Record<string, boolean | number>;
  const ctx: StoryContext = {
    flags: flags as FlagState,
    story: storyH.get() as StoryState,
    count: completedRegionCount(g.world.get()),
    location: 'hub',
    index: null,
  };
  const commit = () => {
    g.flags.set(ctx.flags);
    storyH.set(ctx.story);
  };

  // Chapter 0 and the first partner, as a new game plays them.
  // At count 0 the first region's welcome gives the partner (owner direction v0.63).
  flags[CHAPTER_0_DONE] = true;
  if (o.count > 0 && !g.hasStarter()) flags[STARTER_FLAG] = true;
  // Track CLASS: a generated save is not interrupted by the first-class offer (Menu → Trainer).
  flags[CLASS_OFFER_LATER_FLAG] = true;
  engine.enterHub(ctx, host);

  const hubAt = (last: boolean) => {
    if (last && o.finalHub === false) return;
    engine.enterHub(ctx, host);
  };

  while (ctx.count < o.count) {
    const r = order.find((x) => g.world.get().regions[x]?.status !== 'complete');
    if (!r) break;
    report.order.push(r);
    g.world.set(startExpedition(g.world.get(), r));
    const standard = engine.data.standardRegions.includes(r);
    engine.enterRegion(
      ctx,
      r,
      standard ? (g.world.get().regions[r]?.completedAtEntry ?? ctx.count) + 1 : null,
    );
    ctx.flags['story-count' as FlagId] = ctx.count;
    engine.playEligible(ctx, host);
    ctx.flags[championshipFlag(r)] = true;
    engine.playEligible(ctx, host);
    const def = regionStory(r);
    if (!engine.isRegionStoryDone(ctx, r))
      throw new Error(
        `generated save: ${r}'s story did not finish (${report.scenesPlayed.slice(-3).join(', ')})`,
      );
    commit();
    const done = tryCompleteRegion(g.world.get(), r, ctx.flags, (def?.coreFlags ?? []) as FlagId[]);
    if (done.regions[r]?.status !== 'complete') throw new Error(`generated save: ${r} did not complete`);
    g.world.set(done);
    ctx.count = completedRegionCount(done);
    ctx.flags['story-count' as FlagId] = ctx.count;
    hubAt(ctx.count >= o.count);
    commit();
  }

  // The party, at the band of the final count, and the player at the hub.
  if (o.count > 0) g.setParty(generatedParty(g, levelAt(bandFor(Math.min(8, ctx.count)), o.levelPos ?? 700)));
  g.world.set({ ...g.world.get(), position: { ...NEW_GAME_POSITION }, respawn: NEW_GAME_POSITION.areaId });
  commit();
  story.sync();
  return report;
}

/** A save at the endgame: all eight regions, the global championship and the epilogue done. */
export function advanceToEndgame(g: SliceGame): LateSaveReport {
  const report = advanceStory(g, { count: 8 });
  const flags = g.flags.get() as Record<string, boolean | number>;
  flags[GLOBAL_COMPLETE_FLAG] = true;
  flags[EPILOGUE_DONE_FLAG] = true;
  flags[sceneSeenFlag('hub-epilogue' as never)] = true;
  g.flags.set(flags as FlagState);
  return report;
}
