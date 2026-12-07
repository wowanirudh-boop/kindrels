/**
 * Iron Capital's story (track S5; bible §4.7): the full spine plays after Sky Shelf's handoff in
 * every standard-region order, sets `story:iron-capital:done` (`iron-capital-story-done`) and the
 * `iron-capital-fleet-charts` handoff that opens First Wilds. The scenes are dropped into the stub
 * story data (the other regions stay skeletons), so the same data also plays every one of the 120
 * region orders to the epilogue. Every line passes the tone lint, the name scan and the cutscene
 * budget (at most 6 boxes before the player acts again).
 */
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  IC,
  IRON_CAPITAL_HOOK_IDS,
  IRON_CAPITAL_OBJECTIVE_TEXT,
  IRON_CAPITAL_OBJECTIVES,
  IRON_CAPITAL_RIVALS,
  IRON_CAPITAL_SCENE_HOOKS,
  IRON_CAPITAL_SCENES,
  IRON_CAPITAL_SPEAKERS,
  IRON_CAPITAL_STORY,
  IRON_CAPITAL_TRAINERS,
  ironCapitalStoryTriggers,
  SKY_SHELF_HANDOFF,
  speakerName,
} from '../../../content/regions/iron-capital/story';
import { IRON_CAPITAL_HOOKS } from '../../../content/regions/iron-capital/world/scripts';
import { TIDEWATER_SPEAKERS } from '../../../content/regions/tidewater/story';
import { REGION_OUTLINES } from '../../../content/story/arc';
import { CAST } from '../../../content/story/cast';
import { when as ifCmd } from '../../../content/story/hub/script';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { RivalCast } from '../../../content/story/types';
import {
  CONTENT_ID_PATTERN,
  type FlagId,
  type RegionId,
  STANDARD_REGION_IDS,
} from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import {
  asStoryCmd,
  lintScriptTone,
  lintStory,
  newStoryState,
  playthrough,
  type StoryContext,
  type StoryData,
  StoryEngine,
  type StoryHost,
  sayBoxes,
  walkScript,
} from '../../../src/engine/story';
import { loadDenylist, scanText } from '../../../tools/namescan/scan.mjs';
import { permutations } from '../../fixtures/story/fixtureStory';
import { testRng } from '../../fixtures/story/rng';
import { stubStory } from './stubStory';

const REGION = 'iron-capital';

/** A flag's value by its plain id. */
const flagOf = (ctx: StoryContext, flag: string) => ctx.flags[flag as FlagId];

/** The stub story with Iron Capital replaced by the real scenes. */
function storyWithIronCapital(): StoryData {
  const stub = stubStory();
  return {
    ...stub,
    scenes: [...stub.scenes.filter((s) => !s.id.startsWith(`${REGION}-`)), ...IRON_CAPITAL_SCENES],
    regions: stub.regions.map((g) => (g.regionId === REGION ? IRON_CAPITAL_STORY.gate : g)),
    objectives: [...IRON_CAPITAL_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== REGION)],
  };
}

const SPINE = [
  'iron-capital-arrival',
  'iron-capital-depot',
  'iron-capital-metro',
  'iron-capital-assembly',
  'iron-capital-archive',
  'iron-capital-front-break',
  'iron-capital-depots',
  'iron-capital-stoll',
  'iron-capital-kael',
  'iron-capital-resolution',
  'iron-capital-championship',
  'iron-capital-handoff',
];

interface Run {
  ctx: StoryContext;
  said: string[];
  engine: StoryEngine;
}

/** A host that records each box, wins every battle (unless `battle` says otherwise) and picks. */
function recordingHost(
  said: string[],
  pick: (options: string[]) => number = () => 0,
  battle: StoryHost['battle'] = () => 'won',
): StoryHost {
  return {
    say: (c) => said.push(`${c.speaker}: ${c.lines.join(' ')}`),
    choose: (c) => pick(c.options),
    battle,
  };
}

/** Plays the hub, the standard regions in `order` and Sky Shelf, then Iron Capital. */
function playUntilIronCapital(order: readonly RegionId[], seed = 20261207): Run {
  const engine = StoryEngine.create(storyWithIronCapital(), testRng(seed));
  const said: string[] = [];
  const host = recordingHost(said);
  const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
  engine.enterHub(ctx, host);
  for (const [i, region] of [...order, 'sky-shelf' as RegionId, REGION as RegionId].entries()) {
    engine.enterRegion(ctx, region, i < order.length ? i + 1 : null);
    if (region === REGION) said.length = 0;
    engine.playEligible(ctx, host);
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    if (region === REGION) break;
    ctx.count++;
    engine.enterHub(ctx, host);
  }
  return { ctx, said, engine };
}

/** Plays Iron Capital alone, from Sky Shelf's handoff, at a given completed-region count. */
function playAtCount(count: number, host: StoryHost, data = storyWithIronCapital()) {
  const engine = StoryEngine.create(data, testRng(5));
  const ctx: StoryContext = {
    flags: { [SKY_SHELF_HANDOFF as FlagId]: true },
    story: newStoryState(),
    count,
    location: 'hub',
    index: null,
  };
  engine.enterRegion(ctx, REGION, null);
  const played = engine.playEligible(ctx, host);
  return { engine, ctx, played };
}

/**
 * The longest run of dialogue boxes on any path through a script before the player acts again
 * (a choice or a battle). Each element of `start` is one possible run length coming in.
 */
function longestRun(script: readonly EventCmd[], start: number[] = [0]): { max: number; end: number[] } {
  let runs = [...start];
  let max = Math.max(...runs);
  const sub = (list: unknown, from: number[]) => {
    const r = longestRun(Array.isArray(list) ? (list as EventCmd[]) : [], from);
    max = Math.max(max, r.max);
    return r.end;
  };
  for (const c of script) {
    if (c.cmd === 'say') runs = runs.map((n) => n + 1);
    else if (c.cmd === 'choose') runs = (c.branches as EventCmd[][]).flatMap((b) => sub(b, [0]));
    else if (c.cmd === 'battle') runs = [...sub(c.win, [0]), ...(c.lose ? sub(c.lose, [0]) : [])];
    else if (c.cmd === 'if') runs = [...sub(c.then, runs), ...sub(c.else, runs)];
    max = Math.max(max, ...runs);
  }
  return { max, end: [...new Set(runs)] };
}

const ORDERS: RegionId[][] = [
  [...STANDARD_REGION_IDS],
  [...STANDARD_REGION_IDS].reverse(),
  ['fjord', 'canopy', 'tidewater', 'starwell', 'terrace'],
];

describe('Iron Capital story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(storyWithIronCapital())).toEqual([]);
  });

  it('builds only commands the story engine reads', () => {
    for (const s of IRON_CAPITAL_SCENES)
      walkScript(s.script, (c) => expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull());
  });

  it('reads and sets only its own flags and Sky Shelf’s handoff; never the count or the hub', () => {
    const ok = new RegExp(`^(${REGION}-|${SKY_SHELF_HANDOFF}$)`);
    for (const s of IRON_CAPITAL_SCENES) {
      expect(s.id.startsWith(`${REGION}-`)).toBe(true);
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
    }
    expect(IRON_CAPITAL_SCENES[0]?.when).toBe(SKY_SHELF_HANDOFF);
  });

  it('sets the handoff the bible and arc name', () => {
    expect(REGION_OUTLINES.find((o) => o.regionId === REGION)?.handoff).toBe(IC.fleetCharts);
    expect(IRON_CAPITAL_SCENES.flatMap((s) => s.sets)).toContain(IC.fleetCharts);
    expect(REGION_OUTLINES.find((o) => o.regionId === 'sky-shelf')?.handoff).toBe(SKY_SHELF_HANDOFF);
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...IRON_CAPITAL_SPEAKERS.map((s) => s.id)]);
    for (const s of IRON_CAPITAL_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    const tidewater = new Set<string>(TIDEWATER_SPEAKERS.map((s) => s.id));
    const ids = IRON_CAPITAL_SPEAKERS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const sp of IRON_CAPITAL_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
      expect(tidewater.has(sp.id), sp.id).toBe(false);
      expect(speakerName(sp.id)).toBe(sp.name);
    }
  });

  it('gives a line to exactly the cast members the bible places here', () => {
    const speaking = new Set<string>(
      IRON_CAPITAL_SCENES.flatMap((s) => sayBoxes(s.script).map((b) => b.speaker)),
    );
    const castHere = CAST.filter((c) => c.appears.includes(REGION)).map((c) => c.id as string);
    expect([...speaking].filter((id) => CAST.some((c) => c.id === id)).sort()).toEqual(castHere.sort());
    const rivalsHere = CAST.filter((c): c is RivalCast => c.role === 'rival' && REGION in c.advanced).map(
      (c) => c.rivalId as string,
    );
    expect([...IRON_CAPITAL_RIVALS].sort()).toEqual(rivalsHere.sort());
  });

  it('binds every scene to a hook the region declares', () => {
    const declared = IRON_CAPITAL_HOOKS.map((h) => h.id);
    for (const id of IRON_CAPITAL_HOOK_IDS) expect(declared, id).toContain(id);
    for (const s of IRON_CAPITAL_SCENES)
      expect(IRON_CAPITAL_HOOK_IDS).toContain(IRON_CAPITAL_SCENE_HOOKS[s.id]);
    expect(Object.keys(IRON_CAPITAL_SCENE_HOOKS).sort()).toEqual(IRON_CAPITAL_SCENES.map((s) => s.id).sort());
  });

  it('points every objective at a real area where one of its scenes plays', () => {
    const spineAreas = new Set(
      SPINE.map((id) => IRON_CAPITAL_HOOKS.find((h) => h.id === IRON_CAPITAL_SCENE_HOOKS[id])?.areaId),
    );
    for (const o of IRON_CAPITAL_OBJECTIVES) {
      expect(spineAreas.has(o.at ?? ''), o.id).toBe(true);
      expect(existsSync(`content/regions/${REGION}/world/${o.at}.area.ts`), o.id).toBe(true);
      expect(IRON_CAPITAL_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
    }
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of IRON_CAPITAL_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(IRON_CAPITAL_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('gives the rival battle a lose branch, and every other battle none (retry on loss)', () => {
    for (const s of IRON_CAPITAL_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd !== 'battle') return;
        expect(c.lose !== undefined, `${s.id}: ${String(c.trainer)}`).toBe(c.kind === 'rival');
      });
  });
});

describe('Iron Capital lines', () => {
  const deny = loadDenylist();

  it.each(IRON_CAPITAL_SCENES.map((s) => [s.id, s] as const))(
    '%s passes the tone lint, the name scan and the budget',
    (_id, s) => {
      expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
      expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
      expect(longestRun(s.script).max).toBeLessThanOrEqual(6);
    },
  );

  it('the budget check counts boxes across branches', () => {
    const say: EventCmd = { cmd: 'say', speaker: 'x', lines: ['a'] };
    const seven = Array.from({ length: 7 }, () => say);
    expect(longestRun(seven).max).toBe(7);
    expect(longestRun([...seven.slice(0, 4), ifCmd('a', [say, say, say])]).max).toBe(7);
    expect(
      longestRun([...seven.slice(0, 4), { cmd: 'choose', options: [], branches: [[say]] }, say]).max,
    ).toBe(4);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of IRON_CAPITAL_SCENES)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });
});

describe('Iron Capital spine (S5 acceptance)', () => {
  it.each(ORDERS.map((o) => [o.join(' '), o] as const))('plays in full after %s', (label, order) => {
    for (const seed of [1, 42, 20261207]) {
      const run = playUntilIronCapital(order, seed);
      const at = `${label}, seed ${seed}`;
      expect(run.ctx.count, at).toBe(6);
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), `${at}: ${id}`).toBe(true);
      for (const f of [IC.storyDone, IC.championship, IC.fleetCharts, IC.handoffDone, IC.metroRestored])
        expect(flagOf(run.ctx, f), `${at}: ${f}`).toBe(true);
      expect(run.ctx.story.chaptersSeen, at).toContain(7);
      expect(run.said[0], at).toMatch(/^kasimir: /);
    }
  });

  it.each([0, 3, 6, 7])('plays the same at count %i (no line depends on the count)', (count) => {
    const said: string[] = [];
    const { engine, ctx, played } = playAtCount(count, recordingHost(said));
    expect(played.slice(0, SPINE.length)).toEqual(SPINE);
    expect(engine.isRegionStoryDone(ctx, REGION)).toBe(true);
    const base: string[] = [];
    playAtCount(6, recordingHost(base));
    expect(said).toEqual(base);
  });

  it('does not start before Sky Shelf’s handoff', () => {
    const engine = StoryEngine.create(storyWithIronCapital(), testRng(1));
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 6, location: 'hub', index: null };
    engine.enterRegion(ctx, REGION, null);
    expect(engine.eligibleScenes(ctx)).toEqual([]);
  });

  it('plays to the end whichever option the player takes', () => {
    for (const pickLast of [false, true]) {
      const said: string[] = [];
      const host = recordingHost(said, (o) => (pickLast ? o.length - 1 : 0));
      const { engine, ctx } = playAtCount(6, host);
      for (const id of SPINE) expect(engine.isSeen(ctx, id as never), id).toBe(true);
      expect(flagOf(ctx, pickLast ? IC.opposed : IC.heard)).toBe(true);
      expect(flagOf(ctx, pickLast ? IC.heard : IC.opposed)).toBeUndefined();
    }
  });

  it('raises Kasimir’s and Nadia’s regard only through the player’s choices', () => {
    const first = playAtCount(
      6,
      recordingHost([], () => 0),
    );
    expect(first.ctx.story.rivalRegard).toEqual({ nadia: 2 });
    const second = playAtCount(
      6,
      recordingHost([], () => 1),
    );
    expect(second.ctx.story.rivalRegard).toEqual({ kasimir: 3 });
  });

  it('carries on after a lost rival battle with Kasimir', () => {
    const said: string[] = [];
    const host = recordingHost(said, undefined, (c) =>
      c.trainer === IRON_CAPITAL_TRAINERS.kasimir ? 'lost' : 'won',
    );
    const { ctx } = playAtCount(6, host);
    expect(flagOf(ctx, IC.arrived)).toBe(true);
    expect(said.join('\n')).toContain('You will win the next one');
  });

  it('records exactly one stance, even when the Kael battle is lost and retried', () => {
    let pick = 0;
    let loseKael = true;
    const host: StoryHost = {
      choose: () => pick,
      battle: (c) => {
        if (c.trainer === IRON_CAPITAL_TRAINERS.kael && loseKael) {
          loseKael = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const { engine, ctx, played } = playAtCount(6, host);
    expect(played).not.toContain('iron-capital-kael');
    expect(flagOf(ctx, IC.heard)).toBe(true);
    expect(flagOf(ctx, IC.kaelBeaten)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, IC.opposed)).toBe(true);
    expect(flagOf(ctx, IC.heard)).toBeUndefined();
    expect(flagOf(ctx, IC.storyDone)).toBe(true);
    expect(flagOf(ctx, IC.fleetCharts)).toBe(true);
  });

  it('plays every region order to the epilogue with Iron Capital’s real scenes', () => {
    const engine = StoryEngine.create(storyWithIronCapital(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(run.context.flags[IC.fleetCharts as FlagId], label).toBe(true);
    }
  });
});

describe('Iron Capital’s scenes as world triggers', () => {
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

  it('plays the spine to the handoff at its hooks, speakers shown by name', async () => {
    const said: string[] = [];
    const flags: FlagState = { [SKY_SHELF_HANDOFF as FlagId]: true };
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: ironCapitalStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    let last = '';
    for (const id of SPINE) {
      const hookId = IRON_CAPITAL_SCENE_HOOKS[id];
      if (hookId === last) continue;
      last = hookId ?? '';
      const hook = IRON_CAPITAL_HOOKS.find((h) => h.id === hookId);
      if (!hook) throw new Error(id);
      engine.enterArea(hook.areaId);
      await engine.idle();
    }
    for (const f of [IC.storyDone, IC.championship, IC.fleetCharts, IC.handoffDone])
      expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    expect(said[0]).toMatch(/^Kasimir Volk: /);
    expect(said.some((x) => /^[a-z-]+: /.test(x))).toBe(false);
  });
});
