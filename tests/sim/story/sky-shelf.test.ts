/**
 * Sky Shelf's story (track S5): the five-beat spine plays in full after every one of the 120
 * standard-region orders, sets `story:sky-shelf:done` (`sky-shelf-story-done`) and the handoff
 * `sky-shelf-ledger` that opens Iron Capital, records exactly one stance, and binds each scene to
 * a hook the region track placed in a real area. The scenes are dropped into the stub story data
 * (the other regions stay skeletons). Every line passes the tone lint, the name scan and the
 * cutscene budget (at most 6 boxes before the player acts again).
 */
import { describe, expect, it } from 'vitest';
import { SKY_SHELF_AREAS } from '../../../content/regions/sky-shelf/region';
import {
  SKY,
  SKY_SHELF_CHAPTER,
  SKY_SHELF_CORE_FLAGS,
  SKY_SHELF_HOOK_IDS,
  SKY_SHELF_OBJECTIVE_TEXT,
  SKY_SHELF_OBJECTIVES,
  SKY_SHELF_OPEN,
  SKY_SHELF_SCENE_HOOKS,
  SKY_SHELF_SCENES,
  SKY_SHELF_SPEAKERS,
  SKY_SHELF_STORY,
  SKY_SHELF_TRAINERS,
  skyShelfStoryTriggers,
  speakerName,
} from '../../../content/regions/sky-shelf/story';
import { AREA as GRAVITY_FALLS } from '../../../content/regions/sky-shelf/world/gravity-falls.area';
import { AREA as HALO_SPIRE } from '../../../content/regions/sky-shelf/world/halo-spire.area';
import { AREA as LATTICE_WORKS } from '../../../content/regions/sky-shelf/world/lattice-works.area';
import { SKY_SHELF_HOOKS } from '../../../content/regions/sky-shelf/world/scripts';
import { CAST } from '../../../content/story/cast';
import { REGION_FACTIONS } from '../../../content/story/factions';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import {
  CONTENT_ID_PATTERN,
  type FlagId,
  type RegionId,
  rivalId,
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

const flagOf = (ctx: StoryContext, flag: string) => ctx.flags[flag as FlagId];

/** The stub story with Sky Shelf's skeleton replaced by the real scenes. */
function withSkyShelf(): StoryData {
  const stub = stubStory();
  return {
    ...stub,
    scenes: [...stub.scenes.filter((s) => !s.id.startsWith('sky-shelf-')), ...SKY_SHELF_SCENES],
    regions: stub.regions.map((g) => (g.regionId === 'sky-shelf' ? SKY_SHELF_STORY.gate : g)),
    objectives: [...SKY_SHELF_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== 'sky-shelf')],
  };
}

const SPINE = SKY_SHELF_SCENES.map((s) => s.id as string);

/** The most boxes a script shows before the player acts (a choice or a battle). */
function longestRun(script: readonly EventCmd[], carry = 0): { max: number; out: number } {
  let run = carry;
  let max = carry;
  for (const c of script) {
    if (c.cmd === 'say') {
      run++;
      max = Math.max(max, run);
    } else if (c.cmd === 'choose') {
      let out = 0;
      for (const b of (c.branches as EventCmd[][]) ?? []) {
        const r = longestRun(b, 0);
        max = Math.max(max, r.max);
        out = Math.max(out, r.out);
      }
      run = out;
    } else if (c.cmd === 'battle') {
      let out = 0;
      for (const b of [c.win, c.lose] as (EventCmd[] | undefined)[]) {
        const r = longestRun(b ?? [], 0);
        max = Math.max(max, r.max);
        out = Math.max(out, r.out);
      }
      run = out;
    } else if (c.cmd === 'if') {
      let out = run;
      for (const b of [c.then, c.else] as (EventCmd[] | undefined)[]) {
        const r = longestRun(b ?? [], run);
        max = Math.max(max, r.max);
        out = Math.max(out, r.out);
      }
      run = out;
    }
  }
  return { max, out: run };
}

/** Enters Sky Shelf with chapter 5 done at the given count and plays every eligible scene. */
function playSkyShelf(count: number, host: StoryHost, seed = 20261207) {
  const engine = StoryEngine.create(withSkyShelf(), testRng(seed));
  const ctx: StoryContext = {
    flags: { [SKY_SHELF_OPEN as FlagId]: true },
    story: newStoryState(),
    count,
    location: 'hub',
    index: null,
  };
  engine.enterRegion(ctx, 'sky-shelf', null);
  const played = engine.playEligible(ctx, host);
  return { engine, ctx, played };
}

describe('Sky Shelf story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(withSkyShelf())).toEqual([]);
  });

  it('builds only commands the story engine reads, and opens no rival slot', () => {
    for (const s of SKY_SHELF_SCENES)
      walkScript(s.script, (c) => {
        expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull();
        expect(c.cmd, s.id).not.toBe('story.rivalSlot');
      });
  });

  it('reads and sets only its own flags and the chapter 5 flag: no count, no standard region', () => {
    const ok = /^(sky-shelf-|hub-chapter-5-done$)/;
    for (const s of SKY_SHELF_SCENES) {
      expect(s.id.startsWith('sky-shelf-')).toBe(true);
      expect(s.regionId).toBe('sky-shelf');
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
      for (const r of STANDARD_REGION_IDS) expect(text, s.id).not.toContain(`"${r}-`);
      expect(text, s.id).not.toContain('story-count');
    }
  });

  it('names only cast members who appear here and its own minor speakers', () => {
    const minor = new Set<string>(SKY_SHELF_SPEAKERS.map((s) => s.id));
    for (const s of SKY_SHELF_SCENES)
      for (const b of sayBoxes(s.script)) {
        const id = b.speaker as string;
        const c = CAST.find((x) => x.id === id);
        if (c) expect(c.appears, `${s.id}: ${id}`).toContain('sky-shelf');
        else expect(minor.has(id), `${s.id}: ${id}`).toBe(true);
      }
    for (const sp of SKY_SHELF_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
      expect(speakerName(sp.id)).toBe(sp.name);
    }
  });

  it('gives voice to the local faction and both global factions (bible §4.7)', () => {
    const f = REGION_FACTIONS.find((x) => x.regionId === 'sky-shelf');
    expect(f?.global).toBe('ascendancy');
    const speakers = new Set(SKY_SHELF_SCENES.flatMap((s) => sayBoxes(s.script).map((b) => b.speaker)));
    expect(speakers.has('corrigan' as never)).toBe(true); // the Lift Wardens
    expect(speakers.has('strand' as never)).toBe(true); // the Ascendancy, in full
    expect(speakers.has('supply-officer' as never)).toBe(true); // the Dominion's hold on the engines
    expect(speakers.has('theo' as never) && speakers.has('cassia' as never)).toBe(true);
    const all = SKY_SHELF_SCENES.flatMap((s) => sayBoxes(s.script).map((b) => b.lines.join(' '))).join('\n');
    for (const fact of ['Ministry of Supply', 'Marshal Kael', 'I wrote half of it', 'Project Rootstock'])
      expect(all).toContain(fact);
    expect(all).toContain('That is not winning. That is skipping.');
  });

  it('binds every scene to a hook the region track declares, in a real area', () => {
    expect(Object.keys(SKY_SHELF_SCENE_HOOKS).sort()).toEqual([...SPINE].sort());
    const objects = new Map<string, readonly { id: string }[]>([
      ['lattice-works', LATTICE_WORKS.objects ?? []],
      ['gravity-falls', GRAVITY_FALLS.objects ?? []],
      ['halo-spire', HALO_SPIRE.objects ?? []],
    ]);
    for (const id of SKY_SHELF_HOOK_IDS) {
      const h = SKY_SHELF_HOOKS.find((x) => x.id === id);
      expect(h, id).toBeDefined();
      if (!h) continue;
      expect(SKY_SHELF_AREAS as readonly string[], id).toContain(h.areaId);
      if (h.on === 'interact')
        expect(
          objects.get(h.areaId)?.map((o) => o.id),
          id,
        ).toContain(h.target);
    }
    for (const s of SKY_SHELF_SCENES) expect(SKY_SHELF_HOOK_IDS).toContain(SKY_SHELF_SCENE_HOOKS[s.id]);
  });

  it('names its battles by trainer id only, with content ids; only the rival battle has a lose branch', () => {
    const trainers: string[] = [];
    for (const s of SKY_SHELF_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd !== 'battle') return;
        trainers.push(String(c.trainer));
        expect(c.lose !== undefined, String(c.trainer)).toBe(c.kind === 'rival');
      });
    expect(trainers.sort()).toEqual(Object.values(SKY_SHELF_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('has an English line for every objective, each at a real area', () => {
    for (const o of SKY_SHELF_OBJECTIVES) {
      expect(SKY_SHELF_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
      expect(SKY_SHELF_AREAS as readonly string[], o.id).toContain(o.at);
    }
  });

  it('opens chapter 6 with its arrival, as the stub’s chapter ladder expects', () => {
    const ch = stubStory().chapters.find((c) => c.chapter === SKY_SHELF_CHAPTER.chapter);
    expect(ch?.sceneIds).toEqual([...SKY_SHELF_CHAPTER.sceneIds]);
    expect(SKY_SHELF_SCENES[0]?.id).toBe(SKY_SHELF_CHAPTER.sceneIds[0]);
  });
});

describe('Sky Shelf lines', () => {
  const scenes: StoryScene[] = [...SKY_SHELF_SCENES];
  const deny = loadDenylist();

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it.each(scenes.map((s) => [s.id, s] as const))('%s keeps to 6 boxes between player actions', (_id, s) => {
    expect(longestRun(s.script).max).toBeLessThanOrEqual(6);
  });

  it('speakers, objectives and trainer ids pass the name scan', () => {
    const text = JSON.stringify({ SKY_SHELF_SPEAKERS, SKY_SHELF_OBJECTIVE_TEXT, SKY_SHELF_TRAINERS });
    expect(scanText(text, deny)).toEqual([]);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });
});

describe('Sky Shelf spine', () => {
  const winAll: StoryHost = { choose: () => 0, battle: () => 'won' };

  it.each([0, 3, 7])('plays in full whatever the count (count %i)', (count) => {
    for (const seed of [1, 42, 20261207]) {
      const { engine, ctx } = playSkyShelf(count, winAll, seed);
      for (const id of SPINE) expect(engine.isSeen(ctx, id as never), `${count}/${seed}: ${id}`).toBe(true);
      for (const f of [SKY.storyDone, SKY.championship, SKY.ledger, SKY.handoffDone])
        expect(flagOf(ctx, f), f).toBe(true);
      expect(engine.isRegionStoryDone(ctx, 'sky-shelf')).toBe(true);
      for (const f of SKY_SHELF_CORE_FLAGS) expect(flagOf(ctx, f), f).toBe(true);
    }
  });

  it('says the same lines at every count', () => {
    const lines = (count: number) => {
      const said: string[] = [];
      playSkyShelf(count, { ...winAll, say: (c) => said.push(c.lines.join(' ')) });
      return said;
    };
    expect(lines(3)).toEqual(lines(0));
    expect(lines(7)).toEqual(lines(0));
  });

  it('does not open before chapter 5', () => {
    const engine = StoryEngine.create(withSkyShelf(), testRng(1));
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 5, location: 'hub', index: null };
    engine.enterRegion(ctx, 'sky-shelf', null);
    expect(engine.playEligible(ctx, winAll)).toEqual([]);
  });

  it('plays every branch of every choice to the end', () => {
    for (const pick of [0, 1, 2]) {
      const host: StoryHost = { choose: (c) => Math.min(pick, c.options.length - 1), battle: () => 'won' };
      const { ctx } = playSkyShelf(5, host);
      expect(flagOf(ctx, SKY.handoffDone), `option ${pick}`).toBe(true);
    }
  });

  it('records exactly one stance, even when the boss battle is lost and retried', () => {
    let pick = 0;
    let loseStrand = true;
    const host: StoryHost = {
      choose: () => pick,
      battle: (c) => {
        if (c.trainer === SKY_SHELF_TRAINERS.strand && loseStrand) {
          loseStrand = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const { engine, ctx, played } = playSkyShelf(5, host);
    expect(played).not.toContain('sky-shelf-confrontation');
    expect(flagOf(ctx, SKY.heard)).toBe(true);
    expect(flagOf(ctx, SKY.strandBeaten)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, SKY.opposed)).toBe(true);
    expect(flagOf(ctx, SKY.heard)).toBeUndefined();
    expect(flagOf(ctx, SKY.storyDone)).toBe(true);
  });

  it('goes on the same whether the player wins or loses the rival battle', () => {
    const host: StoryHost = { choose: () => 0, battle: (c) => (c.kind === 'rival' ? 'lost' : 'won') };
    const { ctx } = playSkyShelf(5, host);
    expect(flagOf(ctx, SKY.latticeMet)).toBe(true);
    expect(ctx.story.rivalRegard[rivalId('cassia')]).toBe(1);
    expect(flagOf(ctx, SKY.handoffDone)).toBe(true);
  });

  it('plays after every standard region order, to the epilogue, and hands off to Iron Capital', () => {
    const engine = StoryEngine.create(withSkyShelf(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS] as RegionId[])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      for (const id of SPINE) expect(engine.isSeen(run.context, id as never), `${label}: ${id}`).toBe(true);
      expect(engine.isSeen(run.context, 'iron-capital-arrival' as never), label).toBe(true);
      expect(
        run.events.filter((e) => e.k === 'beat' && e.regionId === 'sky-shelf'),
        label,
      ).toHaveLength(0);
    }
  });
});

describe('Sky Shelf’s scenes as world triggers', () => {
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
    const flags: FlagState = { [SKY_SHELF_OPEN as FlagId]: true };
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: skyShelfStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    const fire = async (id: string) => {
      const h = SKY_SHELF_HOOKS.find((x) => x.id === id);
      if (!h) throw new Error(id);
      if (h.on === 'enterArea') engine.enterArea(h.areaId);
      else engine.interact(h.areaId, h.target);
      await engine.idle();
    };
    for (const id of new Set(SPINE.map((s) => SKY_SHELF_SCENE_HOOKS[s] as string))) await fire(id);
    for (const f of [SKY.storyDone, SKY.championship, SKY.ledger, SKY.handoffDone])
      expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    expect(said[0]).toMatch(/^Pell Corrigan: /);
    expect(said.some((l) => /^[a-z-]+: /.test(l))).toBe(false);
  });

  it('does not fire before chapter 5', async () => {
    const said: string[] = [];
    const flags: FlagState = {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: skyShelfStoryTriggers() as TriggerDef[],
    });
    engine.enterArea('anchorrest');
    await engine.idle();
    expect(said).toEqual([]);
  });
});
