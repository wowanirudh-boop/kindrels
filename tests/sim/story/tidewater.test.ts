/**
 * Tidewater's story (track S4; planning/story.md §6 S4 acceptance): the full five-beat spine
 * plays at counts 0 and 4, sets `story:tidewater:done` (`tidewater-story-done`), gives the
 * `starfall-mosaic` clue and fills all three rival slots from the scheduler. The scenes are
 * dropped into the stub story data (the other regions stay skeletons), so the same data also
 * plays every one of the 120 region orders. Every line passes the tone lint and the name scan.
 */
import { describe, expect, it } from 'vitest';
import {
  STARTER_OFFER_EVENT,
  sliceSceneScript,
  TIDEWATER_CLUE,
  TIDEWATER_FLAVOUR,
  TIDEWATER_HOOK_IDS,
  TIDEWATER_INTRO,
  TIDEWATER_OBJECTIVE_TEXT,
  TIDEWATER_OBJECTIVES,
  TIDEWATER_SCENE_HOOKS,
  TIDEWATER_SCENES,
  TIDEWATER_SPEAKERS,
  TIDEWATER_STORY,
  TIDEWATER_TRAINERS,
  TW,
  tidewaterStoryTriggers,
} from '../../../content/regions/tidewater/story';
import * as tidewaterWorld from '../../../content/regions/tidewater/world/scripts';
import { CAST } from '../../../content/story/cast';
import { CHAPTER_0, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { STORY_COUNT } from '../../../content/story/hub/script';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import {
  CONTENT_ID_PATTERN,
  type FlagId,
  type RegionId,
  STANDARD_REGION_IDS,
} from '../../../src/contracts/ids';
import type { EventCmd, StoryScene } from '../../../src/contracts/story';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import {
  asStoryCmd,
  lintScriptTone,
  lintStory,
  newStoryState,
  playthrough,
  STORY_COUNT_VAR,
  type StoryContext,
  type StoryData,
  StoryEngine,
  type StoryEvent,
  type StoryHost,
  sayBoxes,
  walkScript,
} from '../../../src/engine/story';
import { loadDenylist, scanText } from '../../../tools/namescan/scan.mjs';
import { permutations } from '../../fixtures/story/fixtureStory';
import { testRng } from '../../fixtures/story/rng';
import { stubStory } from './stubStory';

/** A flag's value by its plain id. */
const flagOf = (ctx: StoryContext, flag: string) => ctx.flags[flag as FlagId];

/** The stub story with chapter 0 and Tidewater replaced by the real scenes. */
function sliceStory(): StoryData {
  const stub = stubStory();
  const ours = new Set<string>([...CHAPTER_0_SCENES, ...TIDEWATER_SCENES].map((s) => s.id));
  const dropped = (id: string) =>
    ours.has(id) || id === 'hub-chapter-0' || (id.startsWith('tidewater-') && !ours.has(id));
  return {
    ...stub,
    scenes: [...CHAPTER_0_SCENES, ...stub.scenes.filter((s) => !dropped(s.id)), ...TIDEWATER_SCENES],
    chapters: [CHAPTER_0, ...stub.chapters.filter((c) => c.chapter !== 0)],
    regions: stub.regions.map((g) => (g.regionId === 'tidewater' ? TIDEWATER_STORY.gate : g)),
    objectives: [...TIDEWATER_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== 'tidewater')],
  };
}

const SPINE = [
  'tidewater-arrival',
  'tidewater-guild',
  'tidewater-order-cell',
  'tidewater-catacomb-flood',
  'tidewater-mosaic',
  'tidewater-confrontation',
  'tidewater-resolution',
  'tidewater-championship',
  'tidewater-handoff',
];

interface Run {
  ctx: StoryContext;
  events: StoryEvent[];
  other: EventCmd[];
  said: string[];
  engine: StoryEngine;
}

/** Plays the hub and then the standard regions in `order`, up to and including Tidewater. */
function playUntilTidewater(
  order: readonly RegionId[],
  seed = 20261207,
  pick: (options: string[]) => number = () => 0,
): Run {
  const data = sliceStory();
  const engine = StoryEngine.create(data, testRng(seed));
  const events: StoryEvent[] = [];
  const other: EventCmd[] = [];
  const said: string[] = [];
  const host: StoryHost = {
    say: (c) => said.push(c.lines.join(' ')),
    choose: (c) => pick(c.options),
    battle: () => 'won',
    other: (c) => other.push(c),
    event: (e) => events.push(e),
  };
  const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
  engine.enterHub(ctx, host);
  for (const [i, region] of order.entries()) {
    engine.enterRegion(ctx, region, i + 1);
    if (region === 'tidewater') said.length = 0;
    other.length = region === 'tidewater' ? 0 : other.length;
    engine.playEligible(ctx, host);
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    if (region === 'tidewater') break;
    ctx.count++;
    engine.enterHub(ctx, host);
  }
  return { ctx, events, other, said, engine };
}

const others = STANDARD_REGION_IDS.filter((r) => r !== 'tidewater');

describe('Tidewater story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(sliceStory())).toEqual([]);
  });

  it('builds only commands the story engine reads, plus the starter event', () => {
    for (const s of TIDEWATER_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'emit') expect(c.event).toBe(STARTER_OFFER_EVENT);
        else expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull();
      });
  });

  it('uses the runtime’s name for the region count', () => {
    expect(STORY_COUNT).toBe(STORY_COUNT_VAR);
  });

  it('reads and sets only its own region’s flags, the count and the rivals’ beat flags', () => {
    const ok = /^(tidewater-|rival-[a-z]+-beat-[123]$|story-count$)/;
    for (const s of TIDEWATER_SCENES) {
      expect(s.id.startsWith('tidewater-')).toBe(true);
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
    }
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...TIDEWATER_SPEAKERS.map((s) => s.id)]);
    for (const s of TIDEWATER_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    for (const sp of TIDEWATER_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
    }
  });

  it('binds every scene to a named hook', () => {
    for (const s of TIDEWATER_SCENES) expect(TIDEWATER_HOOK_IDS).toContain(TIDEWATER_SCENE_HOOKS[s.id]);
    expect(Object.keys(TIDEWATER_SCENE_HOOKS).sort()).toEqual(TIDEWATER_SCENES.map((s) => s.id).sort());
  });

  it('uses hook ids the region declares, once the region track’s hooks are merged', () => {
    const hooks = (tidewaterWorld as unknown as { TIDEWATER_HOOKS?: readonly { id: string }[] })
      .TIDEWATER_HOOKS;
    if (!hooks) return; // The hooks land with the region track (R1); the integrator reconciles.
    const ids = hooks.map((h) => h.id);
    for (const id of TIDEWATER_HOOK_IDS) expect(ids, id).toContain(id);
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of TIDEWATER_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(TIDEWATER_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('has an English line for every objective and a flavour line for every rival', () => {
    for (const o of TIDEWATER_OBJECTIVES) expect(TIDEWATER_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
    for (const r of RIVAL_ROSTER) expect(TIDEWATER_FLAVOUR[r]?.length, r).toBeGreaterThan(0);
  });
});

describe('Tidewater lines', () => {
  const scenes: StoryScene[] = [...TIDEWATER_SCENES];
  const deny = loadDenylist();
  const flavourBoxes = Object.values(TIDEWATER_FLAVOUR);

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it('flavour lines pass the tone lint and the name scan', () => {
    for (const box of flavourBoxes) {
      expect(
        lintScriptTone([{ cmd: 'say', speaker: 'x', lines: [...box] }], { banned: STORY_BANNED_WORDS }),
      ).toEqual([]);
      expect(scanText(box.join('\n'), deny)).toEqual([]);
    }
  });

  it('names no other standard region', () => {
    const names = ['terrace', 'starwell', 'fjord', 'canopy'];
    for (const s of scenes)
      for (const b of sayBoxes(s.script))
        for (const n of names) expect(b.lines.join(' ').toLowerCase(), s.id).not.toContain(n);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });
});

describe('Tidewater spine (S4 acceptance)', () => {
  it.each([
    ['count 0', ['tidewater', ...others] as RegionId[]],
    ['count 4', [...others, 'tidewater'] as RegionId[]],
  ])('plays in full at %s', (label, order) => {
    for (const seed of [1, 7, 42, 20261207]) {
      const run = playUntilTidewater(order, seed);
      const at = `${label}, seed ${seed}`;
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), `${at}: ${id}`).toBe(true);
      expect(flagOf(run.ctx, TW.storyDone), at).toBe(true);
      expect(flagOf(run.ctx, TW.championship), at).toBe(true);
      expect(run.ctx.story.clues, at).toContain(TIDEWATER_CLUE);

      const beatsHere = run.events.filter((e) => e.k === 'beat' && e.regionId === 'tidewater');
      expect(beatsHere, at).toHaveLength(3);
      const index = order.indexOf('tidewater') + 1;
      expect(
        run.engine.schedule.beats
          .filter((b) => b.index === index)
          .map((b) => b.slot)
          .sort(),
        at,
      ).toEqual(['arrival', 'mid', 'preChampionship'].sort());
      for (const e of beatsHere) {
        if (e.k !== 'beat') continue;
        expect(flagOf(run.ctx, `tidewater-flavour-${e.rivalId}`), `${at}: ${e.rivalId}`).toBe(true);
        expect(run.said.join('\n'), at).toContain(TIDEWATER_FLAVOUR[e.rivalId]?.[0]);
      }
      const silent = RIVAL_ROSTER.filter((r) => !beatsHere.some((e) => e.k === 'beat' && e.rivalId === r));
      for (const r of silent)
        expect(flagOf(run.ctx, `tidewater-flavour-${r}`), `${at}: ${r}`).toBeUndefined();
    }
  });

  it('offers the first partner only when Tidewater is the first region', () => {
    const first = playUntilTidewater(['tidewater', ...others]);
    expect(first.other.filter((c) => c.cmd === 'emit' && c.event === STARTER_OFFER_EVENT)).toHaveLength(1);
    const last = playUntilTidewater([...others, 'tidewater']);
    expect(last.other.filter((c) => c.cmd === 'emit')).toHaveLength(0);
  });

  it('greets by reputation tier', () => {
    const at = (order: RegionId[]) => playUntilTidewater(order).said.join('\n');
    expect(at(['tidewater', ...others])).toContain('You must be the Atlas student.');
    expect(at([others[0], others[1], 'tidewater', others[2], others[3]] as RegionId[])).toContain(
      'Word travels by boat here.',
    );
    expect(at([...others, 'tidewater'])).toContain('You’re the one from the rankings!');
  });

  it('records exactly one stance, even when the boss battle is lost and retried', () => {
    const data = sliceStory();
    const engine = StoryEngine.create(data, testRng(3));
    let pick = 0;
    let loseTeague = true;
    const host: StoryHost = {
      choose: () => pick,
      battle: (c) => {
        if (c.trainer === TIDEWATER_TRAINERS.teague && loseTeague) {
          loseTeague = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx, host);
    engine.enterRegion(ctx, 'tidewater', 1);
    expect(engine.playEligible(ctx, host)).not.toContain('tidewater-confrontation');
    expect(flagOf(ctx, TW.heard)).toBe(true);
    expect(flagOf(ctx, TW.teagueBeaten)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, TW.opposed)).toBe(true);
    expect(flagOf(ctx, TW.heard)).toBeUndefined();
    expect(flagOf(ctx, TW.storyDone)).toBe(true);
  });

  it('plays every region order to the epilogue with Tidewater’s real scenes', () => {
    const engine = StoryEngine.create(sliceStory(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(
        run.events.filter((e) => e.k === 'beat' && e.regionId === 'tidewater'),
        label,
      ).toHaveLength(3);
    }
  });
});

describe('the slice’s scene scripts', () => {
  it('show speakers by name', () => {
    const s = sliceSceneScript('tidewater-arrival');
    expect(s?.region).toBe('tidewater');
    const speakers = sayBoxes(s?.script ?? []).map((b) => b.speaker as string);
    expect(speakers).toContain('Wren Alder');
    expect(speakers.some((x) => /^[a-z-]+$/.test(x))).toBe(false);
    expect(sliceSceneScript('nope')).toBeNull();
  });
});

describe('Tidewater’s scenes as world triggers (the playable slice)', () => {
  /** A world runtime that wins every battle, takes the first option and records each box. */
  function fakeRuntime(said: string[]): EventRuntime {
    const target = {
      say: async (speaker: string | undefined, lines: readonly string[]) => {
        said.push(`${speaker}: ${lines.join(' ')}`);
      },
      choose: async () => 0,
      battle: async () => 'won' as const,
    };
    return new Proxy(target, {
      get: (t, k) => (k in t ? t[k as keyof typeof t] : async () => undefined),
    }) as unknown as EventRuntime;
  }

  /** Fires each hook in spine order on the world's script engine. */
  async function walk(starterChosen: boolean) {
    const said: string[] = [];
    const flags: FlagState = starterChosen ? { ['slice-starter-chosen' as FlagId]: true } : {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: tidewaterStoryTriggers({ starterChosenFlag: 'slice-starter-chosen' }) as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    const hooks = (tidewaterWorld as unknown as { TIDEWATER_HOOKS: readonly StoryHookLike[] })
      .TIDEWATER_HOOKS;
    const fire = async (id: string) => {
      const h = hooks.find((x) => x.id === id);
      if (!h) throw new Error(id);
      if (h.where === 'area') engine.enterArea(h.areaId);
      else engine.enterTile(h.areaId, h.where[0], h.where[1]);
      await engine.idle();
    };
    for (const id of new Set(SPINE.map((s) => TIDEWATER_SCENE_HOOKS[s] as string))) await fire(id);
    return { flags, said };
  }
  type StoryHookLike = {
    id: string;
    areaId: string;
    where: 'area' | readonly [number, number, number, number];
  };

  it('plays the spine to the handoff at its hooks', async () => {
    const { flags, said } = await walk(false);
    for (const f of [TW.storyDone, TW.championship, TW.handoffDone]) expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    // The region intro's title box comes first, then Wren Alder greets the player.
    expect(said[0]).toBe(`${TIDEWATER_INTRO.title.name}: ${TIDEWATER_INTRO.title.line}`);
    expect(said[1]).toMatch(/^Wren Alder: /);
    expect(said.join('\n')).toContain('It chose you back');
  });

  it('skips the first-partner lines once the game has given the starter', async () => {
    const { flags, said } = await walk(true);
    expect(flags[TW.storyDone as FlagId]).toBe(true);
    expect(said.join('\n')).not.toContain('It chose you back');
  });
});
