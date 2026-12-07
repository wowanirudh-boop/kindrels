/**
 * First Wilds' story (track S5; bible §6.1): the finale's spine plays in full from its cause
 * (Iron Capital's handoff), sets `story:first-wilds:done` and the handoff flag
 * `first-wilds-firstborn`, and reads the same whatever region order came before. Its scenes are
 * dropped into the stub story data (the other regions stay skeletons), so the same data plays
 * every one of the 120 region orders to the epilogue. Every line passes the tone lint and the
 * name scan, and no run of dialogue is longer than the box budget.
 */
import { describe, expect, it } from 'vitest';
import {
  FIRST_WILDS_DOUBLES,
  FIRST_WILDS_HANDOFF,
  FIRST_WILDS_HOOK_IDS,
  FIRST_WILDS_OBJECTIVE_TEXT,
  FIRST_WILDS_OBJECTIVES,
  FIRST_WILDS_RIVAL_PARTS,
  FIRST_WILDS_SCENE_HOOKS,
  FIRST_WILDS_SCENES,
  FIRST_WILDS_SPEAKERS,
  FIRST_WILDS_SPINE,
  FIRST_WILDS_STORY,
  FIRST_WILDS_TRAINERS,
  FW,
  firstWildsStoryTriggers,
  REMEMBERED_STANCES,
} from '../../../content/regions/first-wilds/story';
import { FIRST_WILDS_HOOKS } from '../../../content/regions/first-wilds/world/scripts';
import { REGION_OUTLINES } from '../../../content/story/arc';
import { CAST } from '../../../content/story/cast';
import { REGION_FACTIONS } from '../../../content/story/factions';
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
  childLists,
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

/** The stub story with First Wilds replaced by the real scenes. */
function finaleStory(): StoryData {
  const stub = stubStory();
  return {
    ...stub,
    scenes: [...stub.scenes.filter((s) => !s.id.startsWith('first-wilds-')), ...FIRST_WILDS_SCENES],
    regions: stub.regions.map((g) => (g.regionId === 'first-wilds' ? FIRST_WILDS_STORY.gate : g)),
    objectives: [...FIRST_WILDS_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== 'first-wilds')],
  };
}

const SPINE_IDS = FIRST_WILDS_SPINE.map((s) => s.id as string);

/** Every rival's and faction leader's id that must speak in the finale (bible §6.1). */
const LEADERS = ['brae', 'kael', 'strand', 'ness', 'hale'];

interface Run {
  ctx: StoryContext;
  said: string[];
  speakers: string[];
  battles: EventCmd[];
  engine: StoryEngine;
}

/**
 * Plays First Wilds alone from its cause at a given completed-region count, with the given
 * standard-region stances remembered, picking option `pick` at every choice.
 */
function playFinale(count: number, opts: { heard?: boolean; pick?: number; seed?: number } = {}): Run {
  const engine = StoryEngine.create(finaleStory(), testRng(opts.seed ?? 20261207));
  const said: string[] = [];
  const speakers: string[] = [];
  const battles: EventCmd[] = [];
  const host: StoryHost = {
    say: (c) => {
      said.push(c.lines.join(' '));
      speakers.push(c.speaker);
    },
    choose: (c) => Math.min(opts.pick ?? 0, c.options.length - 1),
    battle: (c) => {
      battles.push(c);
      return 'won';
    },
  };
  const flags: FlagState = { [FW.cause as FlagId]: true };
  if (opts.heard) for (const f of Object.values(REMEMBERED_STANCES)) flags[f as FlagId] = true;
  const ctx: StoryContext = { flags, story: newStoryState(), count, location: 'hub', index: null };
  engine.enterRegion(ctx, 'first-wilds', null);
  engine.playEligible(ctx, host);
  return { ctx, said, speakers, battles, engine };
}

/**
 * The longest run of dialogue boxes the player sits through without acting (a choice or a
 * battle), over every path through the script. `lead` is the run carried in.
 */
function longestRun(script: readonly EventCmd[], lead = 0): { peak: number; tail: number } {
  let run = lead;
  let peak = lead;
  for (const c of script) {
    const s = asStoryCmd(c);
    if (!s) continue;
    if (s.cmd === 'say') {
      run++;
      peak = Math.max(peak, run);
    } else if (s.cmd === 'choose' || s.cmd === 'battle') {
      let tail = 0;
      for (const list of childLists(c)) {
        const r = longestRun(list, 0);
        peak = Math.max(peak, r.peak);
        tail = Math.max(tail, r.tail);
      }
      run = tail;
    } else if (s.cmd === 'if') {
      let tail = run;
      for (const list of childLists(c)) {
        const r = longestRun(list, run);
        peak = Math.max(peak, r.peak);
        tail = Math.max(tail, r.tail);
      }
      run = tail;
    }
  }
  return { peak, tail: run };
}

describe('First Wilds story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(finaleStory())).toEqual([]);
  });

  it('builds only commands the story engine reads', () => {
    for (const s of FIRST_WILDS_SCENES)
      walkScript(s.script, (c) => expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull());
  });

  it('opens no rival slots (an advanced region) and never reads the region count', () => {
    for (const s of FIRST_WILDS_SCENES) {
      const text = JSON.stringify(s);
      expect(text, s.id).not.toContain('story.rivalSlot');
      expect(text, s.id).not.toContain('story-count');
    }
  });

  it('reads and sets only its own flags, its cause and the remembered stances', () => {
    const allowed = new Set<string>([FW.cause, ...Object.values(REMEMBERED_STANCES)]);
    for (const s of FIRST_WILDS_SCENES) {
      expect(s.id.startsWith('first-wilds-'), s.id).toBe(true);
      for (const f of s.sets) expect(f, s.id).toMatch(/^first-wilds-/);
      for (const m of JSON.stringify(s).matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags)
          if (f !== 'true' && !f.startsWith('first-wilds-'))
            expect(allowed.has(f), `${s.id}: ${f}`).toBe(true);
      }
    }
    for (const f of Object.values(REMEMBERED_STANCES)) {
      const region = f.replace(/-stance-heard$/, '');
      expect(STANDARD_REGION_IDS as readonly string[]).toContain(region);
    }
  });

  it('starts from Iron Capital’s handoff and sets the bible’s handoff flag', () => {
    const outlines = (r: string) => REGION_OUTLINES.find((o) => o.regionId === r)?.handoff;
    expect(FIRST_WILDS_SPINE[0]?.when).toBe(outlines('iron-capital'));
    expect(FIRST_WILDS_HANDOFF).toBe(outlines('first-wilds'));
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...FIRST_WILDS_SPEAKERS.map((s) => s.id)]);
    for (const s of FIRST_WILDS_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    for (const sp of FIRST_WILDS_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
    }
  });

  it('binds every scene to a hook the region declares, in a real area', () => {
    const declared = new Map(FIRST_WILDS_HOOKS.map((h) => [h.id, h.areaId]));
    expect(Object.keys(FIRST_WILDS_SCENE_HOOKS).sort()).toEqual(FIRST_WILDS_SCENES.map((s) => s.id).sort());
    for (const s of FIRST_WILDS_SCENES) {
      const hook = FIRST_WILDS_SCENE_HOOKS[s.id];
      expect(FIRST_WILDS_HOOK_IDS).toContain(hook);
      expect(declared.has(hook as string), `${s.id}: ${hook}`).toBe(true);
    }
    for (const o of FIRST_WILDS_OBJECTIVES) expect([...declared.values()], o.id).toContain(o.at as string);
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of FIRST_WILDS_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(FIRST_WILDS_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('fights its doubles beside rivals, as doubles', () => {
    const doubles: EventCmd[] = [];
    for (const s of FIRST_WILDS_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle' && c.format === 'doubles') doubles.push(c);
      });
    expect(doubles.map((c) => c.trainer).sort()).toEqual(Object.keys(FIRST_WILDS_DOUBLES).sort());
    for (const c of doubles) expect(RIVAL_ROSTER as readonly string[]).toContain(c.ally);
  });

  it('has an English line for every objective', () => {
    for (const o of FIRST_WILDS_OBJECTIVES) expect(FIRST_WILDS_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
  });
});

describe('First Wilds lines', () => {
  const scenes: StoryScene[] = [...FIRST_WILDS_SCENES];
  const deny = loadDenylist();

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it.each(scenes.map((s) => [s.id, s] as const))('%s keeps to six boxes between player actions', (_id, s) => {
    expect(longestRun(s.script).peak).toBeLessThanOrEqual(6);
  });

  it('keeps to the finale’s cutscene budget (about ten)', () => {
    expect(FIRST_WILDS_SPINE.length).toBeLessThanOrEqual(10);
  });

  it('speakers, voice notes and objective text pass the name scan', () => {
    const text = JSON.stringify([FIRST_WILDS_SPEAKERS, FIRST_WILDS_OBJECTIVE_TEXT, FIRST_WILDS_RIVAL_PARTS]);
    expect(scanText(text, deny)).toEqual([]);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });

  it('names no standard region (they may have come in any order)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script))
        for (const n of ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy'])
          expect(b.lines.join(' ').toLowerCase(), s.id).not.toContain(n);
  });
});

describe('First Wilds spine (S5 acceptance)', () => {
  it.each([0, 3, 7])('plays in full, the same way, at count %i', (count) => {
    const run = playFinale(count);
    for (const id of SPINE_IDS) expect(run.engine.isSeen(run.ctx, id as never), id).toBe(true);
    for (const f of [FW.storyDone, FW.championship, FW.firstborn, FW.handoffDone])
      expect(flagOf(run.ctx, f), f).toBe(true);
    expect(run.engine.isRegionStoryDone(run.ctx, 'first-wilds')).toBe(true);
    expect(run.said).toEqual(playFinale(7).said);
  });

  it('brings every rival and every faction leader of the finale', () => {
    const run = playFinale(7);
    for (const r of RIVAL_ROSTER) expect(run.speakers, r).toContain(r);
    for (const l of LEADERS) expect(run.speakers, l).toContain(l);
    expect(run.speakers).toContain('ashdown');
    const fw = REGION_FACTIONS.find((r) => r.regionId === 'first-wilds');
    expect(fw?.reveal).toBe('full');
    for (const r of Object.keys(FIRST_WILDS_RIVAL_PARTS)) {
      const scene = FIRST_WILDS_SCENES.find((s) => s.id === FIRST_WILDS_RIVAL_PARTS[r]?.scene);
      expect(
        sayBoxes(scene?.script ?? []).some((b) => b.speaker === r),
        r,
      ).toBe(true);
    }
  });

  it('has Ashdown state the thesis exactly once', () => {
    const run = playFinale(7);
    expect(run.said.filter((l) => l.includes('Change can be earned. It can never be given.'))).toHaveLength(
      1,
    );
  });

  it('fights the Firstborn in a story battle, never a wild one', () => {
    const run = playFinale(7);
    const fb = run.battles.find((b) => b.trainer === FIRST_WILDS_TRAINERS.firstborn);
    expect(fb?.kind).toBe('boss');
    for (const s of FIRST_WILDS_SCENES) walkScript(s.script, (c) => expect(c.cmd).not.toBe('wildBattle'));
  });

  it('warms each ally’s regard once, for the battle fought side by side', () => {
    const run = playFinale(7);
    for (const ally of Object.values(FIRST_WILDS_DOUBLES))
      expect(run.ctx.story.rivalRegard[ally as never], ally).toBe(1);
  });

  it('reads the remembered stances both ways', () => {
    const heard = playFinale(7, { heard: true }).said.join('\n');
    const not = playFinale(7).said.join('\n');
    expect(heard).toContain('You heard me out once.');
    expect(heard).toContain('You listened, on the beacon.');
    expect(heard).toContain('heard him out once, on a spring tide');
    expect(not).toContain('You stopped me once.');
    expect(not).toContain('We disagreed on the beacon.');
    expect(not).toContain('stopped him once, on a spring tide');
  });

  it('records exactly one stance with Brae, even when her battle is lost and retried', () => {
    const engine = StoryEngine.create(finaleStory(), testRng(3));
    let pick = 0;
    let loseBrae = true;
    const host: StoryHost = {
      choose: (c) => Math.min(pick, c.options.length - 1),
      battle: (c) => {
        if (c.trainer === FIRST_WILDS_TRAINERS.brae && loseBrae) {
          loseBrae = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = {
      flags: { [FW.cause as FlagId]: true },
      story: newStoryState(),
      count: 7,
      location: 'hub',
      index: null,
    };
    engine.enterRegion(ctx, 'first-wilds', null);
    expect(engine.playEligible(ctx, host)).toEqual([]);
    expect(flagOf(ctx, FW.heard)).toBe(true);
    expect(flagOf(ctx, FW.arrived)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, FW.opposed)).toBe(true);
    expect(flagOf(ctx, FW.heard)).toBeUndefined();
    expect(flagOf(ctx, FW.storyDone)).toBe(true);
  });

  it('a lost battle leaves its scene to replay, and the story still finishes', () => {
    for (const trainer of Object.values(FIRST_WILDS_TRAINERS)) {
      const engine = StoryEngine.create(finaleStory(), testRng(5));
      let lost = false;
      const host: StoryHost = {
        choose: () => 0,
        battle: (c) => {
          if (c.trainer === trainer && !lost) {
            lost = true;
            return 'lost';
          }
          return 'won';
        },
      };
      const ctx: StoryContext = {
        flags: { [FW.cause as FlagId]: true },
        story: newStoryState(),
        count: 7,
        location: 'hub',
        index: null,
      };
      engine.enterRegion(ctx, 'first-wilds', null);
      engine.playEligible(ctx, host);
      engine.playEligible(ctx, host);
      expect(lost, trainer).toBe(true);
      expect(flagOf(ctx, FW.handoffDone), trainer).toBe(true);
    }
  });

  it('plays every region order to the epilogue with First Wilds’ real scenes', () => {
    const engine = StoryEngine.create(finaleStory(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS] as RegionId[])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      for (const id of SPINE_IDS)
        expect(run.events, `${label}: ${id}`).toContainEqual({ k: 'scene', sceneId: id });
      expect(run.context.story.chaptersSeen, label).toContain(8);
    }
  });
});

describe('First Wilds’ scenes as world triggers', () => {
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
    const flags: FlagState = { [FW.cause as FlagId]: true };
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: firstWildsStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    for (const hookId of new Set(SPINE_IDS.map((s) => FIRST_WILDS_SCENE_HOOKS[s] as string))) {
      const h = FIRST_WILDS_HOOKS.find((x) => x.id === hookId);
      if (!h) throw new Error(hookId);
      engine.enterArea(h.areaId);
      await engine.idle();
    }
    for (const f of [FW.storyDone, FW.championship, FW.handoffDone]) expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE_IDS) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    expect(said[0]).toMatch(/^Kasimir Volk: /);
    expect(said.some((x) => /^[a-z-]+: /.test(x))).toBe(false);
  });

  it('plays nothing before the cause is set', async () => {
    const said: string[] = [];
    const flags: FlagState = {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: firstWildsStoryTriggers() as TriggerDef[],
    });
    for (const h of FIRST_WILDS_HOOKS) {
      engine.enterArea(h.areaId);
      await engine.idle();
    }
    expect(said).toEqual([]);
  });
});
