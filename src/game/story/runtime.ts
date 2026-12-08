/**
 * The game's story runtime (track I7): the story engine's rules played on the world's script
 * interpreter, against a `SliceGame`'s save.
 *
 * - **Count and index.** The completed-region count is the world's (`completedRegionCount`);
 *   it is mirrored into the `story-count` flag, which scenes and flavour lines read. A standard
 *   region's expedition index is its `completedAtEntry` + 1 (standard regions come first).
 * - **Rival slots.** The rival schedule is built once per save by `StoryEngine.create` (seeded
 *   from the save, beats already played pinned) and kept in the story slice. `story.rivalSlot`
 *   plays the beats the schedule puts in that slot of this expedition, each once; a beat's flag
 *   (`rival-<id>-beat-<n>`) is set to the expedition index, as the engine does.
 * - **Chapters.** On a hub entry, count-keyed chapters 1–9 that are due and unseen play in order
 *   (chapter 0 is the slice's, `src/game/slice/story.ts`); the advanced chapters 6–8 are marked
 *   seen once their region's arrival has played. Other hub scenes whose gate holds (the
 *   epilogue) play after them.
 * - **Epilogue boxes.** Before the epilogue, each rival's regard is written to
 *   `epilogue-warm-<id>` (regard ≥ `WARM_REGARD`), so the scene picks the warm or cool box.
 */
import { when } from '../../../content/story/hub/script';
import { WARM_REGARD } from '../../../content/story/rivals';
import { rivalTrainerId } from '../../../content/story/rivalTeams';
import { completedRegionCount } from '../../contracts/bands';
import type { FlagId, RegionId, RivalId } from '../../contracts/ids';
import type {
  EventCmd,
  GlobalChapter,
  RivalSchedule,
  RivalSlot,
  StoryData,
  StoryState,
} from '../../contracts/story';
import type { FlagState, WorldState } from '../../contracts/world';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import type { CommandApi } from '../../engine/script';
import { beatsInSlot, rivalBeatFlag, STORY_COUNT_VAR, StoryEngine, sceneSeenFlag } from '../../engine/story';
import type { SliceGame } from '../slice/game';
import { STORY_SLICE } from '../slice/slices';
import { gameStoryData, storySpeakerName } from './data';
import { NARRATOR, warmFlag } from './hubScenes';

/** Marks a global chapter seen in the story slice (the hub script ends each chapter with it). */
export const CHAPTER_SEEN_COMMAND = 'story.chapterSeen';
/** The script source name of a hub entry's story (logs and tests). */
export const HUB_STORY_SOURCE = 'story:hub';

/** The expedition index of the active region, or null outside a standard expedition. */
export function expeditionIndex(world: WorldState, data: StoryData): number | null {
  const r = world.activeRegion;
  if (!r || !data.standardRegions.includes(r)) return null;
  const k = world.regions[r]?.completedAtEntry ?? completedRegionCount(world);
  return k + 1;
}

const LIST_KEYS = ['then', 'else', 'win', 'lose', 'caught', 'fled'] as const;

/** A story script as the world shows it: speakers by name, the narrator unnamed. */
export function forWorld(script: readonly EventCmd[]): EventCmd[] {
  return script.map((c) => {
    let out: EventCmd = { ...c };
    if ((c.cmd === 'say' || c.cmd === 'choose') && typeof c.speaker === 'string') {
      const { speaker: _drop, ...rest } = out;
      out = c.speaker === NARRATOR ? rest : { ...rest, speaker: storySpeakerName(c.speaker) };
    }
    for (const key of LIST_KEYS) {
      const v = c[key];
      if (Array.isArray(v)) (out as Record<string, unknown>)[key] = forWorld(v as EventCmd[]);
    }
    if (Array.isArray(c.branches))
      (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map(forWorld);
    return out;
  });
}

/** The prefix of a rival beat's battle marker (`rivalBattleMarker`). */
const RIVAL_BATTLE_PREFIX = 'rival-battle:';

/**
 * A rival beat as it plays in one region's slot (track STORY2): every battle against a rival
 * marker becomes that rival's trainer for this region and slot (content/story/rivalTeams.ts).
 */
export function withRivalTrainers(
  script: readonly EventCmd[],
  region: string,
  slot: RivalSlot,
  canBattle = true,
): EventCmd[] {
  return script.flatMap((c): EventCmd[] => {
    if (
      !canBattle &&
      c.cmd === 'battle' &&
      typeof c.trainer === 'string' &&
      c.trainer.startsWith(RIVAL_BATTLE_PREFIX)
    ) {
      // No partner yet (the first region's arrival can come before the guide's offer): the
      // rival puts the battle off, and the beat still plays.
      const rival = c.trainer.slice(RIVAL_BATTLE_PREFIX.length);
      return [{ cmd: 'say', speaker: storySpeakerName(rival), lines: [...NO_PARTNER_LINE] }];
    }
    const out: EventCmd = { ...c };
    if (c.cmd === 'battle' && typeof c.trainer === 'string' && c.trainer.startsWith(RIVAL_BATTLE_PREFIX))
      (out as Record<string, unknown>).trainer = rivalTrainerId(
        region,
        c.trainer.slice(RIVAL_BATTLE_PREFIX.length),
        slot,
      );
    for (const key of LIST_KEYS) {
      const v = c[key];
      if (Array.isArray(v))
        (out as Record<string, unknown>)[key] = withRivalTrainers(v as EventCmd[], region, slot, canBattle);
    }
    if (Array.isArray(c.branches))
      (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map((b) =>
        withRivalTrainers(b, region, slot, canBattle),
      );
    return [out];
  });
}

/** What a rival says when the player has no Kindrel to battle with yet. */
export const NO_PARTNER_LINE = ['No partner yet? Then we battle next time. Go and meet one.'] as const;

/** A scene as one world script: plays only if its gate holds and it is unseen, then marks it. */
function sceneScript(data: StoryData, id: string): EventCmd[] {
  const s = data.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`unknown scene "${id}"`);
  const seen = sceneSeenFlag(s.id);
  return [when(`(${s.when}) && !${seen}`, [...forWorld(s.script), { cmd: 'setFlag', flag: seen }])];
}

export class GameStory {
  private engineCache: StoryEngine | null = null;
  private readonly storyH;

  constructor(
    readonly g: SliceGame,
    readonly data: StoryData = gameStoryData(),
  ) {
    this.storyH = g.system.handle(g.save, STORY_SLICE);
  }

  private flagsRef(): Record<string, boolean | number> {
    return this.g.flags.get() as Record<string, boolean | number>;
  }

  private setFlag(id: string, v: boolean | number): void {
    const f = this.flagsRef();
    f[id] = v;
    this.g.flags.set(f as FlagState);
  }

  /** Completed regions. */
  count(): number {
    return completedRegionCount(this.g.world.get());
  }

  /** The active standard region's expedition index, or null. */
  index(): number | null {
    return expeditionIndex(this.g.world.get(), this.data);
  }

  /** The story engine and the save's rival schedule (built and stored on first use). */
  engine(): StoryEngine {
    if (this.engineCache) return this.engineCache;
    const story: StoryState = structuredClone(this.storyH.get());
    const rng = createRng(combine32(this.g.save.seed >>> 0, fnv1a32('story:rivals')));
    const e = StoryEngine.create(this.data, rng, this.g.flags.get(), story);
    const cur = this.storyH.get();
    if (cur.rivalSchedule !== story.rivalSchedule) this.storyH.set({ ...cur, rivalSchedule: e.schedule });
    this.engineCache = e;
    return e;
  }

  schedule(): RivalSchedule {
    return this.engine().schedule;
  }

  /**
   * Brings the derived story state up to date: `story-count`, the advanced chapters seen and the
   * epilogue's regard flags. Call on start and on every area change.
   */
  sync(): void {
    this.setFlag(STORY_COUNT_VAR, this.count());
    const flags = this.g.flags.get();
    for (const c of this.data.chapters)
      if (c.atCount === undefined && c.sceneIds.some((id) => flags[sceneSeenFlag(id)] === true))
        this.g.markChapterSeen(c.chapter);
    const regard = this.storyH.get().rivalRegard;
    for (const r of this.data.rivals) this.setFlag(warmFlag(r), (regard[r] ?? 0) >= WARM_REGARD);
  }

  /** The beats this slot of the current expedition still has to play, in schedule order. */
  pendingBeats(slot: RivalSlot): { rivalId: RivalId; beat: number; flag: FlagId; script: EventCmd[] }[] {
    const index = this.index();
    if (index === null) return [];
    const flags = this.g.flags.get();
    const region = this.g.world.get().activeRegion ?? '';
    const canBattle = this.g.party().some((k) => k.hp > 0);
    return beatsInSlot(this.schedule(), index, slot)
      .filter((b) => flags[rivalBeatFlag(b.rivalId, b.beat)] === undefined)
      .map((b) => {
        const def = this.data.rivalBeats.find((x) => x.rivalId === b.rivalId && x.beat === b.beat);
        if (!def) throw new Error(`rival "${b.rivalId}" has no beat ${b.beat}`);
        return {
          rivalId: b.rivalId,
          beat: b.beat,
          flag: rivalBeatFlag(b.rivalId, b.beat),
          script: withRivalTrainers(sceneScript(this.data, def.sceneId), region, slot, canBattle),
        };
      });
  }

  /** The `story.rivalSlot` command: plays the slot's beats; a beat counts once it has played. */
  async rivalSlot(c: EventCmd, api: CommandApi): Promise<'abort' | undefined> {
    const slot = c.slot as RivalSlot;
    if (!this.data.rivalSlots.includes(slot)) return undefined;
    const index = this.index();
    if (index === null) return undefined;
    for (const b of this.pendingBeats(slot)) {
      if ((await api.run(b.script)) === 'aborted') return 'abort';
      const def = this.data.rivalBeats.find((x) => x.rivalId === b.rivalId && x.beat === b.beat);
      if (def && api.flags[sceneSeenFlag(def.sceneId)] === true) api.setFlag(b.flag, index);
    }
    return undefined;
  }

  /** Count-keyed chapters (1–9) due at this count and not yet seen, in order. */
  dueChapters(): GlobalChapter[] {
    const count = this.count();
    const seen = this.storyH.get().chaptersSeen;
    return this.data.chapters
      .filter(
        (c) => c.chapter > 0 && c.atCount !== undefined && c.atCount <= count && !seen.includes(c.chapter),
      )
      .map((c) => c.chapter)
      .sort((a, b) => a - b);
  }

  /**
   * What a hub entry plays now: due chapters, each marked seen at its end, then the hub's other
   * scenes whose gate holds (the epilogue). Null when nothing is due.
   */
  hubScript(): EventCmd[] | null {
    this.sync();
    const out: EventCmd[] = [];
    for (const ch of this.dueChapters()) {
      const def = this.data.chapters.find((c) => c.chapter === ch);
      for (const id of def?.sceneIds ?? []) out.push(...sceneScript(this.data, id));
      out.push({ cmd: CHAPTER_SEEN_COMMAND, chapter: ch });
    }
    const chapterScenes = new Set(this.data.chapters.flatMap((c) => c.sceneIds as string[]));
    const flags = this.g.flags.get();
    for (const s of this.data.scenes)
      if (s.regionId === 'hub' && !chapterScenes.has(s.id) && flags[sceneSeenFlag(s.id)] !== true)
        out.push(...sceneScript(this.data, s.id));
    // Only worth running when a chapter is due or some hub scene's gate holds now.
    const live = out.some((c) => c.cmd === CHAPTER_SEEN_COMMAND) || this.hubSceneReady();
    return live ? out : null;
  }

  private hubSceneReady(): boolean {
    const e = this.engine();
    const ctx = {
      flags: { ...this.g.flags.get() },
      story: this.storyH.get(),
      count: this.count(),
      location: 'hub' as const,
      index: null,
    };
    return e.eligibleScenes(ctx).length > 0;
  }

  /** The `story.chapterSeen` command. */
  chapterSeen(c: EventCmd): void {
    const n = c.chapter;
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 9)
      this.g.markChapterSeen(n as GlobalChapter);
  }

  /** True once a region's core story is done (story gate). */
  regionDone(regionId: RegionId): boolean {
    const e = this.engine();
    return e.isRegionStoryDone(
      {
        flags: this.g.flags.get(),
        story: this.storyH.get(),
        count: this.count(),
        location: 'hub',
        index: null,
      },
      regionId,
    );
  }
}
