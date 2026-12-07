/**
 * Terrace's story (track S5; planning/tracks/S5.md acceptance): the full five-beat spine plays
 * at counts 0, 3 and 4, sets `story:terrace:done` (`terrace-story-done`), gives the
 * `elder-resonance` clue and fills all three rival slots from the scheduler. The scenes are
 * dropped into the stub story data (the other regions stay skeletons), so the same data also
 * plays every one of the 120 region orders. Every scene binds to a hook in a real Terrace area,
 * keeps within the cutscene budget, and every line passes the tone lint and the name scan.
 */
import { describe, expect, it } from 'vitest';
import { TERRACE_AREAS } from '../../../content/regions/terrace/region';
import {
  STARTER_OFFER_EVENT,
  speakerName,
  TERRACE_CLUE,
  TERRACE_FLAVOUR,
  TERRACE_HOOK_IDS,
  TERRACE_OBJECTIVE_TEXT,
  TERRACE_OBJECTIVES,
  TERRACE_SCENE_HOOKS,
  TERRACE_SCENES,
  TERRACE_SPEAKERS,
  TERRACE_STORY,
  TERRACE_TRAINERS,
  TR,
  terraceStoryTriggers,
} from '../../../content/regions/terrace/story';
import { AREA as iceCaves } from '../../../content/regions/terrace/world/ice-caves.area';
import { AREA as mirrormere } from '../../../content/regions/terrace/world/mirrormere.area';
import { AREA as mirrormereCourt } from '../../../content/regions/terrace/world/mirrormere-court.area';
import { AREA as mistcloister } from '../../../content/regions/terrace/world/mistcloister.area';
import { AREA as monasteryCellars } from '../../../content/regions/terrace/world/monastery-cellars.area';
import { AREA as ropehang } from '../../../content/regions/terrace/world/ropehang.area';
import { AREA as saltstair } from '../../../content/regions/terrace/world/saltstair.area';
import { TERRACE_HOOKS } from '../../../content/regions/terrace/world/scripts';
import { AREA as stepvale } from '../../../content/regions/terrace/world/stepvale.area';
import { CAST } from '../../../content/story/cast';
import { CHAPTER_0, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { STORY_COUNT, when } from '../../../content/story/hub/script';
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

/** The stub story with chapter 0 and Terrace replaced by the real scenes. */
function terraceStory(): StoryData {
  const stub = stubStory();
  const ours = new Set<string>([...CHAPTER_0_SCENES, ...TERRACE_SCENES].map((s) => s.id));
  const dropped = (id: string) =>
    ours.has(id) || id === 'hub-chapter-0' || (id.startsWith('terrace-') && !ours.has(id));
  return {
    ...stub,
    scenes: [...CHAPTER_0_SCENES, ...stub.scenes.filter((s) => !dropped(s.id)), ...TERRACE_SCENES],
    chapters: [CHAPTER_0, ...stub.chapters.filter((c) => c.chapter !== 0)],
    regions: stub.regions.map((g) => (g.regionId === 'terrace' ? TERRACE_STORY.gate : g)),
    objectives: [...TERRACE_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== 'terrace')],
  };
}

const SPINE = [
  'terrace-arrival',
  'terrace-keepers',
  'terrace-continuum',
  'terrace-ice-dam',
  'terrace-elder-crystal',
  'terrace-acolyte',
  'terrace-confrontation',
  'terrace-resolution',
  'terrace-championship',
  'terrace-handoff',
];

interface Run {
  ctx: StoryContext;
  events: StoryEvent[];
  other: EventCmd[];
  said: string[];
  engine: StoryEngine;
}

/** Plays the hub and then the standard regions in `order`, up to and including Terrace. */
function playUntilTerrace(order: readonly RegionId[], seed = 20261207): Run {
  const engine = StoryEngine.create(terraceStory(), testRng(seed));
  const events: StoryEvent[] = [];
  const other: EventCmd[] = [];
  const said: string[] = [];
  const host: StoryHost = {
    say: (c) => said.push(c.lines.join(' ')),
    choose: () => 0,
    battle: () => 'won',
    other: (c) => other.push(c),
    event: (e) => events.push(e),
  };
  const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
  engine.enterHub(ctx, host);
  for (const [i, region] of order.entries()) {
    engine.enterRegion(ctx, region, i + 1);
    if (region === 'terrace') {
      said.length = 0;
      other.length = 0;
    }
    engine.playEligible(ctx, host);
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    if (region === 'terrace') break;
    ctx.count++;
    engine.enterHub(ctx, host);
  }
  return { ctx, events, other, said, engine };
}

const others = STANDARD_REGION_IDS.filter((r) => r !== 'terrace');
/** Region orders that put Terrace at completed-region count 0, 3 and 4 (the last standard). */
const AT_COUNT: readonly [string, RegionId[]][] = [
  ['count 0', ['terrace', ...others]],
  ['count 3', [...others.slice(0, 3), 'terrace', ...others.slice(3)]],
  ['count 4', [...others, 'terrace']],
];

/**
 * The longest run of dialogue boxes the player reads without a choice or a battle, on any path
 * through the script (the cutscene budget). A rival slot plays another scene, so it ends a run
 * too. The flavour lines after a slot are guarded so that at most one plays, so a group of them
 * counts as one box.
 */
function longestRun(script: readonly EventCmd[], start = 0): { max: number; end: number } {
  let run = start;
  let max = start;
  const isFlavour = (c: EventCmd) => c.cmd === 'if' && String(c.when).startsWith('!terrace-flavour-');
  for (let i = 0; i < script.length; i++) {
    const c = script[i] as EventCmd;
    if (c.cmd === 'say') {
      run++;
    } else if (c.cmd === 'choose' || c.cmd === 'story.rivalSlot') {
      run = 0;
      for (const b of (c.branches as EventCmd[][] | undefined) ?? []) {
        const r = longestRun(b, 0);
        max = Math.max(max, r.max);
        run = Math.max(run, r.end);
      }
    } else if (c.cmd === 'battle') {
      run = 0;
      for (const key of ['win', 'lose'] as const) {
        const r = longestRun((c[key] as EventCmd[] | undefined) ?? [], 0);
        max = Math.max(max, r.max);
        run = Math.max(run, r.end);
      }
    } else if (isFlavour(c)) {
      while (i + 1 < script.length && isFlavour(script[i + 1] as EventCmd)) i++;
      run++;
    } else if (c.cmd === 'if') {
      const a = longestRun((c.then as EventCmd[] | undefined) ?? [], run);
      const b = longestRun((c.else as EventCmd[] | undefined) ?? [], run);
      max = Math.max(max, a.max, b.max);
      run = Math.max(a.end, b.end);
    }
    max = Math.max(max, run);
  }
  return { max, end: run };
}

describe('Terrace story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(terraceStory())).toEqual([]);
  });

  it('builds only commands the story engine reads, plus the starter event', () => {
    for (const s of TERRACE_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'emit') expect(c.event).toBe(STARTER_OFFER_EVENT);
        else expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull();
      });
  });

  it('uses the runtime’s name for the region count', () => {
    expect(STORY_COUNT).toBe(STORY_COUNT_VAR);
  });

  it('reads and sets only its own region’s flags, the count and the rivals’ beat flags', () => {
    const ok = /^(terrace-|rival-[a-z]+-beat-[123]$|story-count$)/;
    for (const s of TERRACE_SCENES) {
      expect(s.id.startsWith('terrace-')).toBe(true);
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
    }
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...TERRACE_SPEAKERS.map((s) => s.id)]);
    for (const s of TERRACE_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    for (const sp of TERRACE_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
    }
    expect(new Set(TERRACE_SPEAKERS.map((s) => s.id)).size).toBe(TERRACE_SPEAKERS.length);
  });

  it('gives faction leaders and regional leads only to their own home region', () => {
    for (const s of TERRACE_SCENES)
      for (const b of sayBoxes(s.script)) {
        const c = CAST.find((m) => m.id === b.speaker);
        if (c && c.role !== 'rival') expect(c.appears, `${s.id}: ${c.id}`).toContain('terrace');
      }
  });

  it('binds every scene to a named hook', () => {
    for (const s of TERRACE_SCENES) expect(TERRACE_HOOK_IDS).toContain(TERRACE_SCENE_HOOKS[s.id]);
    expect(Object.keys(TERRACE_SCENE_HOOKS).sort()).toEqual(TERRACE_SCENES.map((s) => s.id).sort());
  });

  it('binds every hook to a real Terrace area, and every interaction to an object in it', () => {
    const areas: Record<string, { objects?: readonly { id: string }[] }> = {
      stepvale,
      mistcloister,
      ropehang,
      saltstair,
      mirrormere,
      'ice-caves': iceCaves,
      'monastery-cellars': monasteryCellars,
      'mirrormere-court': mirrormereCourt,
    };
    for (const id of TERRACE_HOOK_IDS) {
      const h = TERRACE_HOOKS.find((x) => x.id === id);
      expect(h, id).toBeDefined();
      if (!h) continue;
      expect(TERRACE_AREAS as readonly string[], id).toContain(h.areaId);
      const area = areas[h.areaId];
      expect(area, `${id}: ${h.areaId}`).toBeDefined();
      if (h.on === 'interact')
        expect(
          area?.objects?.map((o) => o.id),
          id,
        ).toContain(h.target);
    }
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of TERRACE_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(TERRACE_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('has an English line for every objective and a flavour line for every rival', () => {
    for (const o of TERRACE_OBJECTIVES) expect(TERRACE_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
    for (const r of RIVAL_ROSTER) expect(TERRACE_FLAVOUR[r]?.length, r).toBeGreaterThan(0);
  });

  it.each(TERRACE_SCENES.map((s) => [s.id, s] as const))(
    '%s keeps within the cutscene budget (at most 6 boxes between choices)',
    (_id, s) => {
      expect(longestRun(s.script).max).toBeLessThanOrEqual(6);
    },
  );

  it('measures the budget the way it claims to', () => {
    const say = (n: number): EventCmd[] => Array.from({ length: n }, () => ({ cmd: 'say', lines: ['x'] }));
    expect(longestRun(say(7)).max).toBe(7);
    expect(longestRun([...say(4), { cmd: 'choose', options: [], branches: [say(2)] }, ...say(4)]).max).toBe(
      6,
    );
    expect(longestRun([...say(3), when('x', say(4), say(1))]).max).toBe(7);
  });
});

describe('Terrace lines', () => {
  const scenes: StoryScene[] = [...TERRACE_SCENES];
  const deny = loadDenylist();
  const flavourBoxes = Object.values(TERRACE_FLAVOUR);

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it('flavour lines and speaker notes pass the tone lint and the name scan', () => {
    for (const box of flavourBoxes) {
      expect(
        lintScriptTone([{ cmd: 'say', speaker: 'x', lines: [...box] }], { banned: STORY_BANNED_WORDS }),
      ).toEqual([]);
      expect(scanText(box.join('\n'), deny)).toEqual([]);
    }
    expect(scanText(JSON.stringify(TERRACE_SPEAKERS), deny)).toEqual([]);
  });

  it('names no other standard region', () => {
    const names = ['tidewater', 'starwell', 'fjord', 'canopy', 'delta', 'desert', 'isles'];
    const lines = [
      ...scenes.flatMap((s) => sayBoxes(s.script).map((b) => [s.id, b.lines.join(' ')] as const)),
      ...flavourBoxes.map((b) => ['flavour', b.join(' ')] as const),
    ];
    for (const [id, text] of lines) for (const n of names) expect(text.toLowerCase(), id).not.toContain(n);
  });

  it('never names the global factions, their leaders or their plans (bible §1 rule 4)', () => {
    const hidden = ['ascendancy', 'strand', 'rootstock', 'resonance', 'dominion', 'kael'];
    for (const s of scenes)
      for (const b of sayBoxes(s.script))
        for (const n of hidden) expect(b.lines.join(' ').toLowerCase(), s.id).not.toContain(n);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });
});

describe('Terrace spine (S5 acceptance)', () => {
  it.each(AT_COUNT)('plays in full at %s', (label, order) => {
    for (const seed of [1, 7, 42, 20261207]) {
      const run = playUntilTerrace(order, seed);
      const at = `${label}, seed ${seed}`;
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), `${at}: ${id}`).toBe(true);
      expect(flagOf(run.ctx, TR.storyDone), at).toBe(true);
      expect(flagOf(run.ctx, TR.championship), at).toBe(true);
      expect(flagOf(run.ctx, TR.handoffDone), at).toBe(true);
      expect(run.ctx.story.clues, at).toContain(TERRACE_CLUE);

      const beatsHere = run.events.filter((e) => e.k === 'beat' && e.regionId === 'terrace');
      expect(beatsHere, at).toHaveLength(3);
      const index = order.indexOf('terrace') + 1;
      expect(
        run.engine.schedule.beats
          .filter((b) => b.index === index)
          .map((b) => b.slot)
          .sort(),
        at,
      ).toEqual(['arrival', 'mid', 'preChampionship'].sort());
      for (const e of beatsHere) {
        if (e.k !== 'beat') continue;
        expect(flagOf(run.ctx, `terrace-flavour-${e.rivalId}`), `${at}: ${e.rivalId}`).toBe(true);
        expect(run.said.join('\n'), at).toContain(TERRACE_FLAVOUR[e.rivalId]?.[0]);
      }
      const silent = RIVAL_ROSTER.filter((r) => !beatsHere.some((e) => e.k === 'beat' && e.rivalId === r));
      for (const r of silent) expect(flagOf(run.ctx, `terrace-flavour-${r}`), `${at}: ${r}`).toBeUndefined();
    }
  });

  it('plays its own scenes alone at a late count (7), with no rival slot filled', () => {
    const engine = StoryEngine.create(terraceStory(), testRng(5));
    const said: string[] = [];
    const host: StoryHost = {
      say: (c) => said.push(c.lines.join(' ')),
      choose: () => 1,
      battle: () => 'won',
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 7, location: 'hub', index: null };
    engine.enterRegion(ctx, 'terrace', 8);
    engine.playEligible(ctx, host);
    for (const id of SPINE) expect(engine.isSeen(ctx, id as never), id).toBe(true);
    expect(flagOf(ctx, TR.opposed)).toBe(true);
    expect(said.join('\n')).toContain('The one from the rankings');
    expect(said.join('\n')).not.toContain('It decided for itself');
  });

  it('offers the first partner only when Terrace is the first region', () => {
    const first = playUntilTerrace(['terrace', ...others]);
    expect(first.other.filter((c) => c.cmd === 'emit' && c.event === STARTER_OFFER_EVENT)).toHaveLength(1);
    const later = playUntilTerrace([...others.slice(0, 3), 'terrace', ...others.slice(3)]);
    expect(later.other.filter((c) => c.cmd === 'emit')).toHaveLength(0);
  });

  it('greets by reputation tier', () => {
    const at = (order: RegionId[]) => playUntilTerrace(order).said.join('\n');
    expect(at(['terrace', ...others])).toContain('You’ll be the Atlas student.');
    expect(at([others[0], others[1], 'terrace', others[2], others[3]] as RegionId[])).toContain(
      'a few regions in your boots',
    );
    expect(at([...others, 'terrace'])).toContain('The one from the rankings');
  });

  it('records exactly one stance, even when the boss battle is lost and retried', () => {
    const engine = StoryEngine.create(terraceStory(), testRng(3));
    let pick = 0;
    let loseNess = true;
    const host: StoryHost = {
      choose: () => pick,
      battle: (c) => {
        if (c.trainer === TERRACE_TRAINERS.ness && loseNess) {
          loseNess = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx, host);
    engine.enterRegion(ctx, 'terrace', 1);
    expect(engine.playEligible(ctx, host)).not.toContain('terrace-confrontation');
    expect(flagOf(ctx, TR.heard)).toBe(true);
    expect(flagOf(ctx, TR.acolyteBeaten)).toBe(true);
    expect(flagOf(ctx, TR.nessBeaten)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, TR.opposed)).toBe(true);
    expect(flagOf(ctx, TR.heard)).toBeUndefined();
    expect(flagOf(ctx, TR.storyDone)).toBe(true);
  });

  it('keeps the lead acolyte beaten when Ness’s battle is retried', () => {
    const engine = StoryEngine.create(terraceStory(), testRng(3));
    const fought: string[] = [];
    let loseNess = true;
    const host: StoryHost = {
      choose: () => 0,
      battle: (c) => {
        fought.push(String(c.trainer));
        if (c.trainer === TERRACE_TRAINERS.ness && loseNess) {
          loseNess = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx, host);
    engine.enterRegion(ctx, 'terrace', 1);
    engine.playEligible(ctx, host);
    engine.playEligible(ctx, host);
    expect(fought.filter((t) => t === TERRACE_TRAINERS.leadAcolyte)).toHaveLength(1);
    expect(fought.filter((t) => t === TERRACE_TRAINERS.ness)).toHaveLength(2);
  });

  it('plays every region order to the epilogue with Terrace’s real scenes', () => {
    const engine = StoryEngine.create(terraceStory(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(
        run.events.filter((e) => e.k === 'beat' && e.regionId === 'terrace'),
        label,
      ).toHaveLength(3);
    }
  });
});

describe('Terrace’s scenes as world triggers', () => {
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
      triggers: terraceStoryTriggers({ starterChosenFlag: 'slice-starter-chosen' }) as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    const fire = async (id: string) => {
      const h = TERRACE_HOOKS.find((x) => x.id === id);
      if (!h) throw new Error(id);
      if (h.on === 'enterArea') engine.enterArea(h.areaId);
      else engine.interact(h.areaId, h.target);
      await engine.idle();
    };
    // Spine order, skipping a hook the scene before shares: its follow trigger plays it.
    const hooks = SPINE.map((s) => TERRACE_SCENE_HOOKS[s] as string);
    for (const [i, id] of hooks.entries()) if (hooks[i - 1] !== id) await fire(id);
    return { flags, said };
  }

  it('plays the spine to the handoff at its hooks', async () => {
    const { flags, said } = await walk(false);
    for (const f of [TR.storyDone, TR.championship, TR.handoffDone]) expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    expect(said[0]).toMatch(/^Edda Thorne: /);
    expect(said.join('\n')).toContain('It decided for itself');
  });

  it('skips the first-partner lines once the game has given the starter', async () => {
    const { flags, said } = await walk(true);
    expect(flags[TR.storyDone as FlagId]).toBe(true);
    expect(said.join('\n')).not.toContain('It decided for itself');
  });

  it('shows speakers by name', () => {
    for (const sp of TERRACE_SPEAKERS) expect(speakerName(sp.id)).toBe(sp.name);
    expect(speakerName('ness')).toBe('Halvard Ness');
  });
});
