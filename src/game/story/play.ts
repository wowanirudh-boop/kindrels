/**
 * The story runtime in the playable game (track I7): what `src/game/slice/play.ts` calls, kept
 * here so its own edits stay a few lines. It gives the world every region's story triggers,
 * registers the story commands (rival slots, chapters, the endgame's openers), plays due hub
 * chapters and the epilogue on hub entry, and applies the story test hooks.
 *
 * Test hooks (`__TEST_HOOKS__` builds only, read from the page's query string):
 * - `&chapter=<n>`: a generated save at the count where chapter n plays; chapters 1–5 and 9
 *   play on the first hub entry, an advanced chapter (6–8) on entering its region;
 * - `&storyRegion=<id>`: start an expedition in that region at the area of its first scene,
 *   which plays at once (one story scene in any region);
 * - `&endgame=1`: a save after the epilogue, with the endgame hub open.
 * - `&endgame=1&expedition=<slot>` (track LEGENDS): the same, with the rare expedition to that
 *   legendary site under way and the player at the site's area.
 */

import { LEGENDARY_SITES } from '../../../content/endgame/legendaries';
import { ADVANCED_REGION_IDS, type FormId, type RegionId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { CommandHandler, ScriptEngine, TriggerDef } from '../../engine/script';
import { startExpedition } from '../../engine/world/travel';
import { regionPack, regionStarters } from '../campaign/regions';
import { startSiteExpedition } from '../endgame/expeditions';
import type { SliceGame } from '../slice/game';
import { registerSliceStory } from '../slice/story';
import { giftDoneFlag, practiceDoneFlag, welcomeDoneFlag } from '../slice/welcome';
import { regionStory } from './data';
import { OPEN_ENDGAME_COMMAND, OPEN_WORLD_ARENA_COMMAND } from './hubScenes';
import { advanceStory, advanceToEndgame, countForChapter } from './lateSave';
import { CHAPTER_SEEN_COMMAND, GameStory, HUB_STORY_SOURCE } from './runtime';
import { gameStoryTriggers, regionStoryTriggers } from './triggers';

/** What the browser checks read (`?test=1` builds only). */
export interface StoryTestApi {
  state(): {
    count: number;
    index: number | null;
    chaptersSeen: number[];
    flags: Record<string, boolean | number>;
    hubRunning: boolean;
  };
}

declare global {
  interface Window {
    __kindrelsStory?: StoryTestApi;
  }
}

/** What the endgame provides to the story (both resolve when the player closes the screen). */
export interface StoryEndgamePort {
  /** Opens the global championship (chapter 9). */
  worldArena(): Promise<void>;
  /** Opens the endgame hub (after the epilogue), or one section of it (`facility:<id>`, …). */
  hub(section?: string): Promise<void>;
}

export interface StoryPlayOptions {
  endgame?: StoryEndgamePort;
  /** Opens the endgame hub once the world starts (the `&endgame=1` hook). */
  openEndgame?: boolean;
}

/** The area a region's first scene plays in, with its trigger, or null. */
export function regionStartArea(regionId: RegionId | string): string | null {
  const first = regionStory(regionId)?.scenes[0];
  if (!first) return null;
  const t = regionStoryTriggers(regionId).find((x) => x.id === `story-${first.id}`);
  return t && 'areaId' in t ? t.areaId : null;
}

/** The test hooks this page asks for (test builds only). */
export interface StoryTestHooks {
  chapter: number | null;
  storyRegion: RegionId | null;
  endgame: boolean;
  /** With `endgame`: a legendary site's slot whose expedition starts at once. */
  expedition: string | null;
}

export function readStoryTestHooks(search: string): StoryTestHooks {
  const p = new URLSearchParams(search);
  const n = p.has('chapter') ? Number(p.get('chapter')) : Number.NaN;
  const region = p.get('storyRegion');
  return {
    chapter: Number.isInteger(n) && n >= 0 && n <= 9 ? n : null,
    storyRegion: region && regionStory(region) ? (region as RegionId) : null,
    endgame: p.get('endgame') === '1',
    expedition: LEGENDARY_SITES.some((x) => x.slot === p.get('expedition')) ? p.get('expedition') : null,
  };
}

/**
 * Applies the test hooks to a new game's save; returns the area to start in when a hook moves
 * the player (its first scene should play at once), else null.
 */
export function applyStoryTestHooks(
  g: SliceGame,
  h: StoryTestHooks,
): { areaId?: string; endgame?: boolean } | null {
  if (h.endgame) {
    advanceToEndgame(g);
    const site = h.expedition ? LEGENDARY_SITES.find((x) => x.slot === h.expedition) : undefined;
    if (site?.siteArea) {
      startSiteExpedition(g, site.slot);
      return { endgame: true, areaId: site.siteArea };
    }
    return { endgame: true };
  }
  const advanced = h.chapter !== null && h.chapter >= 6 && h.chapter <= 8;
  if (h.chapter !== null) advanceStory(g, { count: countForChapter(h.chapter), finalHub: false });
  else if (h.storyRegion) advanceStory(g, { count: 0 });
  const region =
    h.storyRegion ?? (advanced ? (ADVANCED_REGION_IDS[(h.chapter as number) - 6] as RegionId) : null);
  if (!region) return null;
  const areaId = regionStartArea(region);
  if (!areaId) return null;
  g.world.set(startExpedition(g.world.get(), region));
  // A start past the region's first town (Terrace's arrival is in Stepvale, after Barleygate)
  // has had that town's welcome, as a player walking in would (owner direction v0.63).
  if (g.party().length === 0 && regionPack(region)?.def.hubArea !== areaId) {
    g.chooseStarter(regionStarters(region).choices[0] as FormId, region);
    const f = g.flags.get() as Record<string, boolean | number>;
    for (const flag of [practiceDoneFlag(region), giftDoneFlag(region), welcomeDoneFlag(region)])
      f[flag] = true;
  }
  return { areaId };
}

/** The story in one running world. */
export class StoryPlay {
  readonly story: GameStory;
  private scripts: ScriptEngine | null = null;
  private hubRunning = false;

  constructor(
    readonly g: SliceGame,
    private readonly o: StoryPlayOptions = {},
  ) {
    this.story = new GameStory(g);
    if (__TEST_HOOKS__ && typeof window !== 'undefined')
      window.__kindrelsStory = {
        state: () => ({
          count: this.story.count(),
          index: this.story.index(),
          chaptersSeen: [...g.story().chaptersSeen],
          flags: { ...(g.flags.get() as Record<string, boolean | number>) },
          hubRunning: this.hubRunning,
        }),
      };
  }

  /** Every region's story triggers (in place of the slice's Tidewater-only list). */
  triggers(): TriggerDef[] {
    return gameStoryTriggers();
  }

  /** Registers the story commands, the slice's included, on the world's interpreter. */
  register(scripts: ScriptEngine): void {
    this.scripts = scripts;
    const rivalSlot: CommandHandler = (c, api) => this.story.rivalSlot(c, api);
    registerSliceStory(scripts, this.g, { rivalSlot });
    scripts.registerCommand(CHAPTER_SEEN_COMMAND, (c) => this.story.chapterSeen(c));
    scripts.registerCommand(OPEN_WORLD_ARENA_COMMAND, async () => {
      await this.o.endgame?.worldArena();
    });
    // `endgame.hub { section? }`: the Horizon Quarter's people open their own section.
    scripts.registerCommand(OPEN_ENDGAME_COMMAND, async (c) => {
      const section = typeof c.section === 'string' ? c.section : undefined;
      await this.o.endgame?.hub(section);
    });
    this.story.sync();
    if (this.o.openEndgame)
      void scripts.run([{ cmd: OPEN_ENDGAME_COMMAND }], { region: 'hub', source: 'story:endgame' });
  }

  /** Menu entries: the endgame hub, once the World Arena has opened. */
  menuExtras(): { label: string; id: string; onPress(): void }[] {
    const f = this.g.flags.get() as Record<string, boolean | number>;
    if (f['hub-chapter-9-done'] !== true || !this.o.endgame || !this.scripts) return [];
    const s = this.scripts;
    return [
      {
        label: 'Atlas board',
        id: 'endgame',
        onPress: () =>
          void s.run([{ cmd: OPEN_ENDGAME_COMMAND }], { region: 'hub', source: 'story:endgame' }),
      },
    ];
  }

  /** On every area change (and on start): sync, then the hub's due story if this is the hub. */
  onArea(regionId: RegionId | 'hub' | string | undefined): void {
    this.story.sync();
    if (regionId === 'hub') this.playHub();
  }

  /** Plays the hub's due chapters and scenes, once at a time. */
  playHub(again = true): Promise<void> {
    const s = this.scripts;
    if (!s || this.hubRunning) return Promise.resolve();
    const script: EventCmd[] | null = this.story.hubScript();
    if (!script) return Promise.resolve();
    this.hubRunning = true;
    const done = () => {
      this.hubRunning = false;
    };
    return s.run(script, { region: 'hub', source: HUB_STORY_SOURCE }).then(async () => {
      done();
      // The World Arena may have finished the global championship: the epilogue follows at once.
      if (again && this.story.hubScript()) await this.playHub(false);
    }, done);
  }
}
