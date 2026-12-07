/**
 * Fjord's story (track S5): the full five-beat spine plays at counts 0, 3 and 4 (the last
 * standard count), sets `story:fjord:done` (`fjord-story-done`), gives the `isolated-lineage`
 * clue and fills all three rival slots from the scheduler. The scenes are dropped into the stub
 * story data (the other regions stay skeletons), so the same data also plays every one of the
 * 120 region orders. Every scene binds to a real hook in a real Fjord area, stays within the
 * box budget, and every line passes the tone lint and the name scan.
 */
import { describe, expect, it } from 'vitest';
import { FJORD_AREAS } from '../../../content/regions/fjord/region';
import {
  FJ,
  FJORD_CLUE,
  FJORD_FLAVOUR,
  FJORD_HOOK_IDS,
  FJORD_OBJECTIVE_TEXT,
  FJORD_OBJECTIVES,
  FJORD_SCENE_HOOKS,
  FJORD_SCENES,
  FJORD_SPEAKERS,
  FJORD_STORY,
  FJORD_TRAINERS,
  fjordStoryTriggers,
  STARTER_OFFER_EVENT,
} from '../../../content/regions/fjord/story';
import { FJORD_STORY_HOOKS } from '../../../content/regions/fjord/world/scripts';
import { STARTER_OFFER_EVENT as TIDEWATER_STARTER_EVENT } from '../../../content/regions/tidewater/story';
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

/** The stub story with chapter 0 and Fjord replaced by the real scenes. */
function fjordStory(): StoryData {
  const stub = stubStory();
  const ours = new Set<string>([...CHAPTER_0_SCENES, ...FJORD_SCENES].map((s) => s.id));
  const dropped = (id: string) => ours.has(id) || id === 'hub-chapter-0' || id.startsWith('fjord-');
  return {
    ...stub,
    scenes: [...CHAPTER_0_SCENES, ...stub.scenes.filter((s) => !dropped(s.id)), ...FJORD_SCENES],
    chapters: [CHAPTER_0, ...stub.chapters.filter((c) => c.chapter !== 0)],
    regions: stub.regions.map((g) => (g.regionId === 'fjord' ? FJORD_STORY.gate : g)),
    objectives: [...FJORD_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== 'fjord')],
  };
}

const SPINE = [
  'fjord-arrival',
  'fjord-dark-beacon',
  'fjord-copper-mine',
  'fjord-sea-caves',
  'fjord-drowned-church',
  'fjord-beacon',
  'fjord-beacon-resolution',
  'fjord-championship',
  'fjord-handoff',
];

/** At most this many boxes before the player acts again (bible §7). */
const MAX_BOXES_BETWEEN_ACTIONS = 6;

/**
 * The longest run of `say` boxes with no choice or battle between them, over every path
 * through the script (the same measure as chapter 0's test). A rival slot starts a beat, so it
 * ends the run; the flavour lines after it are counted as if every rival spoke.
 */
function longestRun(script: readonly EventCmd[], carry = 0): { max: number; tail: number } {
  let run = carry;
  let max = carry;
  for (const c of script) {
    const s = asStoryCmd(c);
    if (s?.cmd === 'say') {
      run++;
      max = Math.max(max, run);
    } else if (s?.cmd === 'choose' || s?.cmd === 'battle') {
      const lists = s.cmd === 'choose' ? (s.branches ?? []) : [s.win ?? [], s.lose ?? []];
      let tail = 0;
      for (const l of lists) {
        const r = longestRun(l, 0);
        max = Math.max(max, r.max);
        tail = Math.max(tail, r.tail);
      }
      run = tail;
    } else if (s?.cmd === 'if') {
      const a = longestRun(s.then, run);
      const b = longestRun(s.else ?? [], run);
      max = Math.max(max, a.max, b.max);
      run = Math.max(a.tail, b.tail);
    } else if (c.cmd === 'emit' || s?.cmd === 'story.rivalSlot') run = 0;
  }
  return { max, tail: run };
}

interface Run {
  ctx: StoryContext;
  events: StoryEvent[];
  other: EventCmd[];
  said: string[];
  engine: StoryEngine;
}

/** Plays the hub and then the standard regions in `order`, up to and including Fjord. */
function playUntilFjord(
  order: readonly RegionId[],
  seed = 20261207,
  pick: (options: string[]) => number = () => 0,
): Run {
  const engine = StoryEngine.create(fjordStory(), testRng(seed));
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
    if (region === 'fjord') {
      said.length = 0;
      other.length = 0;
    }
    engine.playEligible(ctx, host);
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    if (region === 'fjord') break;
    ctx.count++;
    engine.enterHub(ctx, host);
  }
  return { ctx, events, other, said, engine };
}

const others = STANDARD_REGION_IDS.filter((r) => r !== 'fjord');
/** An order that reaches Fjord with `count` regions done. */
const orderAt = (count: number): RegionId[] => [...others.slice(0, count), 'fjord', ...others.slice(count)];

describe('Fjord story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(fjordStory())).toEqual([]);
  });

  it('builds only commands the story engine reads, plus the starter event', () => {
    for (const s of FJORD_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'emit') expect(c.event).toBe(STARTER_OFFER_EVENT);
        else expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull();
      });
  });

  it('uses the runtime’s name for the region count and Tidewater’s starter event', () => {
    expect(STORY_COUNT).toBe(STORY_COUNT_VAR);
    expect(STARTER_OFFER_EVENT).toBe(TIDEWATER_STARTER_EVENT);
  });

  it('reads and sets only its own region’s flags, the count and the rivals’ beat flags', () => {
    const ok = /^(fjord-|rival-[a-z]+-beat-[123]$|story-count$)/;
    for (const s of FJORD_SCENES) {
      expect(s.id.startsWith('fjord-')).toBe(true);
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
    }
  });

  it('keeps its flags consistent: every gate is set by an earlier scene', () => {
    const set = new Set<string>();
    for (const s of FJORD_SCENES) {
      const gateFlags = (s.when.match(/fjord-[a-z0-9-]+/g) ?? []).filter((f) => f !== FJ.championship);
      for (const f of gateFlags) expect(set.has(f), `${s.id}: ${f}`).toBe(true);
      for (const f of s.sets) set.add(f);
      if (s.id === 'fjord-championship') set.add(FJ.championship);
    }
    for (const f of Object.values(FJ)) expect(set.has(f), f).toBe(true);
  });

  it('never names a flag like the runtime’s scene-seen flags', () => {
    const seen = new Set(FJORD_SCENES.map((s) => `${s.id}-seen`));
    for (const s of FJORD_SCENES) for (const f of s.sets) expect(seen.has(f), `${s.id}: ${f}`).toBe(false);
    for (const f of Object.values(FJ)) expect(seen.has(f), f).toBe(false);
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...FJORD_SPEAKERS.map((s) => s.id)]);
    for (const s of FJORD_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    for (const sp of FJORD_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
    }
  });

  it('binds every scene to a hook the region declares, in a real Fjord area', () => {
    const declared = new Map(FJORD_STORY_HOOKS.map((h) => [h.id, h]));
    for (const id of FJORD_HOOK_IDS) {
      const h = declared.get(id);
      expect(h, id).toBeDefined();
      expect(FJORD_AREAS as readonly string[], id).toContain(h?.areaId);
    }
    for (const s of FJORD_SCENES) expect(FJORD_HOOK_IDS).toContain(FJORD_SCENE_HOOKS[s.id]);
    expect(Object.keys(FJORD_SCENE_HOOKS).sort()).toEqual(FJORD_SCENES.map((s) => s.id).sort());
    for (const o of FJORD_OBJECTIVES) expect(FJORD_AREAS as readonly string[], o.id).toContain(o.at);
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of FJORD_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(FJORD_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('has an English line for every objective and a flavour line for every rival', () => {
    for (const o of FJORD_OBJECTIVES) expect(FJORD_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
    for (const r of RIVAL_ROSTER) expect(FJORD_FLAVOUR[r]?.length, r).toBeGreaterThan(0);
  });

  it.each(FJORD_SCENES.map((s) => [s.id, s] as const))(
    '%s runs at most six boxes before the player acts',
    (_id, s) => {
      expect(longestRun(s.script).max).toBeLessThanOrEqual(MAX_BOXES_BETWEEN_ACTIONS);
    },
  );
});

describe('Fjord lines', () => {
  const scenes: StoryScene[] = [...FJORD_SCENES];
  const deny = loadDenylist();

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it('flavour lines, speakers and objectives pass the tone lint and the name scan', () => {
    for (const box of Object.values(FJORD_FLAVOUR)) {
      expect(
        lintScriptTone([{ cmd: 'say', speaker: 'x', lines: [...box] }], { banned: STORY_BANNED_WORDS }),
      ).toEqual([]);
      expect(scanText(box.join('\n'), deny)).toEqual([]);
    }
    expect(scanText(JSON.stringify(FJORD_SPEAKERS), deny)).toEqual([]);
    expect(scanText(JSON.stringify(FJORD_OBJECTIVE_TEXT), deny)).toEqual([]);
  });

  it('names no other standard region', () => {
    const names = ['tidewater', 'terrace', 'starwell', 'canopy', 'delta', 'stiltmoor'];
    for (const s of scenes)
      for (const b of sayBoxes(s.script))
        for (const n of names) expect(b.lines.join(' ').toLowerCase(), s.id).not.toContain(n);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });
});

describe('Fjord spine (S5 acceptance)', () => {
  it.each([0, 3, 4])('plays in full at count %i', (count) => {
    const order = orderAt(count);
    for (const seed of [1, 7, 42, 20261207]) {
      const run = playUntilFjord(order, seed);
      const at = `count ${count}, seed ${seed}`;
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), `${at}: ${id}`).toBe(true);
      expect(flagOf(run.ctx, FJ.storyDone), at).toBe(true);
      expect(flagOf(run.ctx, FJ.championship), at).toBe(true);
      expect(flagOf(run.ctx, FJ.handoffDone), at).toBe(true);
      expect(run.ctx.story.clues, at).toContain(FJORD_CLUE);

      const beatsHere = run.events.filter((e) => e.k === 'beat' && e.regionId === 'fjord');
      expect(beatsHere, at).toHaveLength(3);
      expect(
        run.engine.schedule.beats
          .filter((b) => b.index === count + 1)
          .map((b) => b.slot)
          .sort(),
        at,
      ).toEqual(['arrival', 'mid', 'preChampionship'].sort());
      for (const e of beatsHere) {
        if (e.k !== 'beat') continue;
        expect(flagOf(run.ctx, `fjord-flavour-${e.rivalId}`), `${at}: ${e.rivalId}`).toBe(true);
        expect(run.said.join('\n'), at).toContain(FJORD_FLAVOUR[e.rivalId]?.[0]);
      }
      const silent = RIVAL_ROSTER.filter((r) => !beatsHere.some((e) => e.k === 'beat' && e.rivalId === r));
      for (const r of silent) expect(flagOf(run.ctx, `fjord-flavour-${r}`), `${at}: ${r}`).toBeUndefined();
    }
  });

  it('plays every tone choice through', () => {
    for (const pick of [() => 0, () => 1, (o: string[]) => o.length - 1]) {
      const run = playUntilFjord(orderAt(2), 5, pick);
      expect(flagOf(run.ctx, FJ.storyDone)).toBe(true);
      expect(flagOf(run.ctx, FJ.handoffDone)).toBe(true);
    }
  });

  it('offers the first partner only when Fjord is the first region', () => {
    const first = playUntilFjord(orderAt(0));
    expect(first.other.filter((c) => c.cmd === 'emit' && c.event === STARTER_OFFER_EVENT)).toHaveLength(1);
    const last = playUntilFjord(orderAt(4));
    expect(last.other.filter((c) => c.cmd === 'emit')).toHaveLength(0);
  });

  it('greets by reputation tier', () => {
    const at = (count: number) => playUntilFjord(orderAt(count)).said.join('\n');
    expect(at(0)).toContain('You’ll be the Atlas student.');
    expect(at(1)).toContain('You’ll be the Atlas student.');
    expect(at(2)).toContain('The ferry crews talk.');
    expect(at(3)).toContain('The ferry crews talk.');
    expect(at(4)).toContain('You’re the one from the rankings!');
  });

  it('records exactly one stance, even when the boss battle is lost and retried', () => {
    const engine = StoryEngine.create(fjordStory(), testRng(3));
    let pick = 0;
    let loseHale = true;
    const host: StoryHost = {
      choose: () => pick,
      battle: (c) => {
        if (c.trainer === FJORD_TRAINERS.hale && loseHale) {
          loseHale = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx, host);
    engine.enterRegion(ctx, 'fjord', 1);
    expect(engine.playEligible(ctx, host)).not.toContain('fjord-beacon');
    expect(flagOf(ctx, FJ.heard)).toBe(true);
    expect(flagOf(ctx, FJ.haleBeaten)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, FJ.opposed)).toBe(true);
    expect(flagOf(ctx, FJ.heard)).toBeUndefined();
    expect(flagOf(ctx, FJ.storyDone)).toBe(true);
  });

  it('plays every region order to the epilogue with Fjord’s real scenes', () => {
    const engine = StoryEngine.create(fjordStory(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(
        run.events.filter((e) => e.k === 'beat' && e.regionId === 'fjord'),
        label,
      ).toHaveLength(3);
    }
  });
});

describe('Fjord’s scenes as world triggers', () => {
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

  /** Fires each spine scene's hook in order (a scene that follows on the same hook needs none). */
  async function walk(starterChosen: boolean) {
    const said: string[] = [];
    const flags: FlagState = starterChosen ? { ['slice-starter-chosen' as FlagId]: true } : {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: fjordStoryTriggers({ starterChosenFlag: 'slice-starter-chosen' }) as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    const fire = async (id: string) => {
      const h = FJORD_STORY_HOOKS.find((x) => x.id === id);
      if (!h) throw new Error(id);
      if (h.objectId) engine.interact(h.areaId, h.objectId);
      else engine.enterArea(h.areaId);
      await engine.idle();
    };
    for (const [i, id] of SPINE.entries()) {
      const prev = SPINE[i - 1];
      if (prev && FJORD_SCENE_HOOKS[prev] === FJORD_SCENE_HOOKS[id]) continue;
      await fire(FJORD_SCENE_HOOKS[id] as string);
    }
    return { flags, said };
  }

  it('plays the spine to the handoff at its hooks', async () => {
    const { flags, said } = await walk(false);
    for (const f of [FJ.storyDone, FJ.championship, FJ.handoffDone]) expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    expect(said[0]).toMatch(/^Harbourmaster Kett: /);
    expect(said.join('\n')).toContain('It chose you.');
    expect(said.some((x) => /^[a-z-]+: /.test(x))).toBe(false);
  });

  it('skips the first-partner lines once the game has given the starter', async () => {
    const { flags, said } = await walk(true);
    expect(flags[FJ.storyDone as FlagId]).toBe(true);
    expect(said.join('\n')).not.toContain('It chose you.');
  });
});
