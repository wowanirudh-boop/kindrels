/**
 * The story runtime: runs story scripts against a host, keeps the story and flags slices,
 * plays count-keyed chapters on hub entry and fills rival slots from the schedule.
 *
 * The interpreter here is synchronous and covers the story's commands (`commands.ts`);
 * dialogue, choices and battles go to the host. world-regions' async interpreter will run
 * the same scripts in the game; this one drives the logic, the lints and the tests.
 */
import type { FlagId, RegionId, RivalId, SceneId } from '../../contracts/ids';
import type { Rng } from '../../contracts/rng';
import type { EventCmd, GlobalChapter, StoryScene, StoryState } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { pendingGlobalChapter } from './chapters';
import { asStoryCmd, type BattleCmd, type ChooseCmd, type SayCmd } from './commands';
import { evalFlagExpr, type FlagView } from './flagExpr';
import { nextObjective, type Objective } from './objectives';
import {
  beatsInSlot,
  pinnedFromFlags,
  type RivalSchedule,
  rivalBeatFlag,
  scheduleRivalBeats,
} from './scheduler';
import { BEATS_PER_RIVAL, type BeatNo, type StoryData } from './types';

/** A read-only variable the runtime provides to expressions: the completed-region count. */
export const STORY_COUNT_VAR = 'story-count' as FlagId;
/** Variables no script sets but every expression may read. */
export const RUNTIME_VARS: readonly FlagId[] = [STORY_COUNT_VAR];

/** The flag the runtime sets when a scene has played to its end. */
export function sceneSeenFlag(id: SceneId): FlagId {
  return `${id}-seen` as FlagId;
}

export type StoryEvent =
  | { k: 'scene'; sceneId: SceneId }
  | { k: 'beat'; rivalId: RivalId; beat: BeatNo; index: number; regionId: RegionId; sceneId: SceneId }
  | { k: 'chapter'; chapter: GlobalChapter; count: number };

/** What the runtime asks of the game (or of a test). */
export interface StoryHost {
  say?(c: SayCmd): void;
  /** The chosen option's index. */
  choose(c: ChooseCmd): number;
  battle(c: BattleCmd): 'won' | 'lost';
  /** Commands the story does not own (`warp`, `music`, ...). */
  other?(c: EventCmd): void;
  event?(e: StoryEvent): void;
}

/** The live state one runtime call works on; `flags` and `story` are mutated in place. */
export interface StoryContext {
  flags: FlagState;
  story: StoryState;
  /** Completed regions. */
  count: number;
  /** Where the player is. */
  location: RegionId | 'hub';
  /** The expedition index of the active standard region, else null. */
  index: number | null;
}

export type PlayResult = 'played' | 'aborted' | 'skipped';

export function newStoryState(): StoryState {
  return { clues: [], chaptersSeen: [], rivalRegard: {} };
}

/**
 * Whether a stored schedule still fits the story data: the same number of expedition
 * indices, every rival's three beats exactly once, and only the data's rival slots.
 */
export function scheduleFits(schedule: RivalSchedule, data: StoryData): boolean {
  if (schedule.indexCount !== data.standardRegions.length) return false;
  if (schedule.beats.length !== data.rivals.length * BEATS_PER_RIVAL) return false;
  const seen = new Set<string>();
  for (const b of schedule.beats) {
    const key = `${b.rivalId}#${b.beat}`;
    if (seen.has(key) || !data.rivals.includes(b.rivalId) || !data.rivalSlots.includes(b.slot)) return false;
    if (!Number.isInteger(b.index) || b.index < 1 || b.index > schedule.indexCount) return false;
    seen.add(key);
  }
  return true;
}

export class StoryEngine {
  private readonly scenes = new Map<SceneId, StoryScene>();
  /** Scenes played only through a rival slot. */
  private readonly beatScenes = new Set<SceneId>();
  /** Scenes played only by their count-keyed chapter. */
  private readonly chapterScenes = new Set<SceneId>();

  constructor(
    readonly data: StoryData,
    readonly schedule: RivalSchedule,
  ) {
    for (const s of data.scenes) this.scenes.set(s.id, s);
    for (const b of data.rivalBeats) this.beatScenes.add(b.sceneId);
    for (const c of data.chapters)
      if (c.atCount !== undefined) for (const id of c.sceneIds) this.chapterScenes.add(id);
  }

  /**
   * Builds the engine and its schedule; `flags` pins the beats a save has already played.
   * With `story`, a schedule the story slice holds is reused when it still fits the data
   * (`scheduleFits`); otherwise the new schedule is stored there.
   */
  static create(data: StoryData, rng: Rng, flags: FlagState = {}, story?: StoryState): StoryEngine {
    const stored = story?.rivalSchedule;
    if (stored && scheduleFits(stored, data)) return new StoryEngine(data, stored);
    const schedule = scheduleRivalBeats(
      {
        rivals: data.rivals,
        indexCount: data.standardRegions.length,
        slots: data.rivalSlots,
        constraints: data.constraints,
        chapters: data.chapters,
        pinned: pinnedFromFlags(data.rivals, flags),
      },
      rng,
    );
    if (story) story.rivalSchedule = schedule;
    return new StoryEngine(data, schedule);
  }

  scene(id: SceneId): StoryScene {
    const s = this.scenes.get(id);
    if (!s) throw new Error(`unknown scene "${id}"`);
    return s;
  }

  /** The flags plus the runtime's read-only variables. */
  view(ctx: StoryContext): FlagView {
    return { ...ctx.flags, [STORY_COUNT_VAR]: ctx.count };
  }

  isSeen(ctx: StoryContext, id: SceneId): boolean {
    return ctx.flags[sceneSeenFlag(id)] === true;
  }

  /** True once a region's core story is done (story draft §4 `isCoreStoryDone`). */
  isRegionStoryDone(ctx: StoryContext, regionId: RegionId): boolean {
    const def = this.data.regions.find((r) => r.regionId === regionId);
    if (!def) throw new Error(`no story gate for region "${regionId}"`);
    return evalFlagExpr(def.coreDone, this.view(ctx));
  }

  isEpilogueSeen(ctx: StoryContext): boolean {
    return this.isSeen(ctx, this.data.epilogueSceneId);
  }

  objective(ctx: StoryContext): Objective | null {
    return nextObjective(this.data.objectives, this.view(ctx), ctx.location);
  }

  /** Scenes at the player's location that would play now, in data order. */
  eligibleScenes(ctx: StoryContext): StoryScene[] {
    const view = this.view(ctx);
    return this.data.scenes.filter(
      (s) =>
        s.regionId === ctx.location &&
        !this.beatScenes.has(s.id) &&
        !this.chapterScenes.has(s.id) &&
        !this.isSeen(ctx, s.id) &&
        evalFlagExpr(s.when, view),
    );
  }

  /** Plays eligible scenes until none is left or one aborts; returns the scenes played. */
  playEligible(ctx: StoryContext, host: StoryHost): SceneId[] {
    const played: SceneId[] = [];
    for (;;) {
      const next = this.eligibleScenes(ctx)[0];
      if (!next) return played;
      if (this.playScene(ctx, next.id, host) !== 'played') return played;
      played.push(next.id);
    }
  }

  /** On hub entry: pending chapters in order, then the other eligible hub scenes. */
  enterHub(ctx: StoryContext, host: StoryHost): SceneId[] {
    ctx.location = 'hub';
    ctx.index = null;
    const played: SceneId[] = [];
    for (;;) {
      const ch = pendingGlobalChapter(this.data.chapters, ctx.story, ctx.count);
      if (!ch) break;
      for (const id of ch.sceneIds) {
        if (this.isSeen(ctx, id)) continue;
        const r = this.playScene(ctx, id, host);
        if (r === 'aborted') return played;
        if (r === 'played') played.push(id);
      }
      this.markChapter(ctx, ch.chapter, host);
    }
    played.push(...this.playEligible(ctx, host));
    return played;
  }

  /** Starts an expedition in a region; standard regions get their expedition index. */
  enterRegion(ctx: StoryContext, regionId: RegionId, indexAtEntry: number | null): void {
    ctx.location = regionId;
    ctx.index = this.data.standardRegions.includes(regionId) ? indexAtEntry : null;
  }

  /** Plays one scene if its gate holds. A lost battle with no `lose` branch aborts it. */
  playScene(ctx: StoryContext, id: SceneId, host: StoryHost, inBeat = false): PlayResult {
    const s = this.scene(id);
    if (this.isSeen(ctx, id) || !evalFlagExpr(s.when, this.view(ctx))) return 'skipped';
    if (this.run(s.script, ctx, host, inBeat) === 'aborted') return 'aborted';
    ctx.flags[sceneSeenFlag(id)] = true;
    host.event?.({ k: 'scene', sceneId: id });
    for (const c of this.data.chapters)
      if (c.atCount === undefined && c.sceneIds.includes(id)) this.markChapter(ctx, c.chapter, host);
    return 'played';
  }

  private markChapter(ctx: StoryContext, chapter: GlobalChapter, host: StoryHost): void {
    if (ctx.story.chaptersSeen.includes(chapter)) return;
    ctx.story.chaptersSeen.push(chapter);
    host.event?.({ k: 'chapter', chapter, count: ctx.count });
  }

  /** Runs a command list; 'aborted' when a battle is lost with nowhere to go. */
  run(script: readonly EventCmd[], ctx: StoryContext, host: StoryHost, inBeat = false): 'ok' | 'aborted' {
    for (const raw of script) {
      const c = asStoryCmd(raw);
      if (!c) {
        host.other?.(raw);
        continue;
      }
      let sub: readonly EventCmd[] | undefined;
      switch (c.cmd) {
        case 'say':
          host.say?.(c);
          break;
        case 'choose': {
          const pick = host.choose(c);
          if (!Number.isInteger(pick) || pick < 0 || pick >= c.options.length)
            throw new Error(`choice ${pick} is out of range for ${c.options.length} options`);
          sub = c.branches?.[pick];
          break;
        }
        case 'battle': {
          const result = host.battle(c);
          if (result === 'lost' && !c.lose) return 'aborted';
          sub = result === 'won' ? c.win : c.lose;
          break;
        }
        case 'setFlag':
          ctx.flags[c.flag] = c.value ?? true;
          break;
        case 'clearFlag':
          delete ctx.flags[c.flag];
          break;
        case 'var': {
          const cur = ctx.flags[c.flag];
          const base = c.set ?? (typeof cur === 'number' ? cur : 0);
          ctx.flags[c.flag] = base + (c.add ?? 0);
          break;
        }
        case 'if':
          sub = evalFlagExpr(c.when, this.view(ctx)) ? c.then : c.else;
          break;
        case 'story.clue':
          if (!ctx.story.clues.includes(c.clue)) ctx.story.clues.push(c.clue);
          break;
        case 'story.regard':
          ctx.story.rivalRegard[c.rival] = (ctx.story.rivalRegard[c.rival] ?? 0) + c.delta;
          break;
        case 'story.rivalSlot':
          if (!inBeat && this.fillSlot(ctx, c.slot, host) === 'aborted') return 'aborted';
          break;
      }
      if (sub && this.run(sub, ctx, host, inBeat) === 'aborted') return 'aborted';
    }
    return 'ok';
  }

  private fillSlot(
    ctx: StoryContext,
    slot: StoryData['rivalSlots'][number],
    host: StoryHost,
  ): 'ok' | 'aborted' {
    if (ctx.index === null) return 'ok';
    for (const b of beatsInSlot(this.schedule, ctx.index, slot)) {
      const flag = rivalBeatFlag(b.rivalId, b.beat);
      if (ctx.flags[flag] !== undefined) continue;
      const def = this.data.rivalBeats.find((x) => x.rivalId === b.rivalId && x.beat === b.beat);
      if (!def) throw new Error(`rival "${b.rivalId}" has no beat ${b.beat}`);
      const r = this.playScene(ctx, def.sceneId, host, true);
      if (r === 'aborted') return 'aborted';
      if (r === 'skipped') continue;
      ctx.flags[flag] = ctx.index;
      host.event?.({
        k: 'beat',
        rivalId: b.rivalId,
        beat: b.beat,
        index: ctx.index,
        regionId: ctx.location as RegionId,
        sceneId: def.sceneId,
      });
    }
    return 'ok';
  }
}
