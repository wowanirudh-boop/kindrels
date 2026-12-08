/**
 * Canopy's story (track S5; bible §4.6 "The Loom"): the full five-beat spine plays at every
 * expedition position (counts 0 to 4), sets `story:canopy:done` (`canopy-story-done`), gives the
 * `loom-engine` clue and fills all three rival slots from the scheduler. The scenes are dropped
 * into the stub story data (the other regions stay skeletons), so the same data also plays every
 * one of the 120 region orders. Every scene is bound to a hook in a real Canopy area, stays
 * within the box budget, and every line passes the tone lint and the name scan.
 */
import { describe, expect, it } from 'vitest';
import {
  CANOPY_CLUE,
  CANOPY_FLAVOUR,
  CANOPY_HOOK_IDS,
  CANOPY_INTRO_FLAG,
  CANOPY_OBJECTIVE_TEXT,
  CANOPY_OBJECTIVES,
  CANOPY_SCENE_HOOKS,
  CANOPY_SCENES,
  CANOPY_SPEAKERS,
  CANOPY_STARTER_OFFER_EVENT,
  CANOPY_STORY,
  CANOPY_TITLE_CARD,
  CANOPY_TRAINERS,
  CN,
  canopySpeakerName,
  canopyStoryTriggers,
} from '../../../content/regions/canopy/story';
import { CANOPY_STORY_HOOKS } from '../../../content/regions/canopy/world/scripts';
import { CAST } from '../../../content/story/cast';
import { CHAPTER_0, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { when, withSpeakerNames } from '../../../content/story/hub/script';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaSource } from '../../../src/contracts/area';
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

/** The stub story with chapter 0 and Canopy replaced by the real scenes. */
function canopyStory(): StoryData {
  const stub = stubStory();
  const ours = new Set<string>([...CHAPTER_0_SCENES, ...CANOPY_SCENES].map((s) => s.id));
  const dropped = (id: string) =>
    ours.has(id) || id === 'hub-chapter-0' || (id.startsWith('canopy-') && !ours.has(id));
  return {
    ...stub,
    scenes: [...CHAPTER_0_SCENES, ...stub.scenes.filter((s) => !dropped(s.id)), ...CANOPY_SCENES],
    chapters: [CHAPTER_0, ...stub.chapters.filter((c) => c.chapter !== 0)],
    regions: stub.regions.map((g) => (g.regionId === 'canopy' ? CANOPY_STORY.gate : g)),
    objectives: [...CANOPY_OBJECTIVES, ...stub.objectives.filter((o) => o.scope !== 'canopy')],
  };
}

const SPINE = [
  'canopy-arrival',
  'canopy-council',
  'canopy-river',
  'canopy-dig',
  'canopy-loom',
  'canopy-guardian',
  'canopy-migration',
  'canopy-championship',
  'canopy-handoff',
];

interface Run {
  ctx: StoryContext;
  events: StoryEvent[];
  other: EventCmd[];
  said: string[];
  engine: StoryEngine;
}

/** Plays the hub and then the standard regions in `order`, up to and including Canopy. */
function playUntilCanopy(
  order: readonly RegionId[],
  seed = 20261207,
  pick: (o: string[]) => number = () => 0,
): Run {
  const engine = StoryEngine.create(canopyStory(), testRng(seed));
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
    if (region === 'canopy') {
      said.length = 0;
      other.length = 0;
    }
    engine.playEligible(ctx, host);
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    if (region === 'canopy') break;
    ctx.count++;
    engine.enterHub(ctx, host);
  }
  return { ctx, events, other, said, engine };
}

const others = STANDARD_REGION_IDS.filter((r) => r !== 'canopy');
/** Canopy as the (k+1)-th standard region: played at completed-region count k. */
const orderAt = (k: number): RegionId[] => [...others.slice(0, k), 'canopy', ...others.slice(k)];

/**
 * The longest run of dialogue boxes the player reads without acting, over every path through
 * the script (bible §7: at most 6). A choice, a battle, the first-partner offer and a rival
 * slot (a rival beat, budgeted on its own by the rival track) each end a run.
 */
function longestRun(script: readonly EventCmd[], start = 0): { max: number; run: number } {
  let run = start;
  let max = start;
  const sub = (lists: readonly EventCmd[][], from: number) => {
    let end = 0;
    for (const l of lists) {
      const r = longestRun(l, from);
      max = Math.max(max, r.max);
      end = Math.max(end, r.run);
    }
    return end;
  };
  for (const c of script) {
    if (c.cmd === 'say') {
      run++;
      max = Math.max(max, run);
    } else if (c.cmd === 'choose') {
      run = sub(c.branches as EventCmd[][], 0);
    } else if (c.cmd === 'battle') {
      run = sub([(c.win as EventCmd[]) ?? [], (c.lose as EventCmd[]) ?? []], 0);
    } else if (c.cmd === 'if') {
      run = sub([c.then as EventCmd[], (c.else as EventCmd[]) ?? []], run);
    } else if (c.cmd === 'emit' || c.cmd === 'story.rivalSlot') {
      run = 0;
    }
  }
  return { max, run };
}

const areaModules = import.meta.glob<{ AREA: AreaSource }>(
  '../../../content/regions/canopy/world/*.area.ts',
  {
    eager: true,
  },
);
const AREAS = new Map(Object.values(areaModules).map((m) => [m.AREA.id as string, m.AREA]));

describe('Canopy story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(canopyStory())).toEqual([]);
  });

  it('builds only commands the story engine reads, plus the starter event', () => {
    for (const s of CANOPY_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'emit') expect(c.event).toBe(CANOPY_STARTER_OFFER_EVENT);
        else expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull();
      });
  });

  it('reads and sets only its own region’s flags, the count and the rivals’ beat flags', () => {
    const ok = /^(canopy-|rival-[a-z]+-beat-[123]$|story-count$)/;
    for (const s of CANOPY_SCENES) {
      expect(s.id.startsWith('canopy-')).toBe(true);
      expect(s.regionId).toBe('canopy');
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
    }
  });

  it('sets no stance flag: Canopy has no faction leader to confront (bible §4.6)', () => {
    const text = JSON.stringify(CANOPY_SCENES);
    expect(text).not.toContain('stance');
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...CANOPY_SPEAKERS.map((s) => s.id)]);
    for (const s of CANOPY_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    for (const sp of CANOPY_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
    }
    expect(canopySpeakerName('amaro')).toBe('Speaker Ruel Amaro');
    expect(canopySpeakerName('ranger-fenn')).toBe('Ranger Oriel Fenn');
  });

  it('binds every scene to a hook, and every hook to a real place in a Canopy area', () => {
    for (const s of CANOPY_SCENES) expect(CANOPY_HOOK_IDS).toContain(CANOPY_SCENE_HOOKS[s.id]);
    expect(Object.keys(CANOPY_SCENE_HOOKS).sort()).toEqual(CANOPY_SCENES.map((s) => s.id).sort());
    for (const id of CANOPY_HOOK_IDS) {
      const hook = CANOPY_STORY_HOOKS.find((h) => h.id === id);
      expect(hook, id).toBeDefined();
      if (!hook) continue;
      const area = AREAS.get(hook.areaId);
      expect(area?.regionId, `${id}: ${hook.areaId}`).toBe('canopy');
      if (hook.on === 'interact')
        expect(
          area?.objects?.some((o) => o.kind === 'npc' && o.id === hook.target),
          `${id}: ${hook.target}`,
        ).toBe(true);
    }
  });

  it('puts every objective in a real Canopy area', () => {
    for (const o of CANOPY_OBJECTIVES) expect(AREAS.get(String(o.at))?.regionId, o.id).toBe('canopy');
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of CANOPY_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(CANOPY_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('has an English line for every objective and a flavour line for every rival', () => {
    for (const o of CANOPY_OBJECTIVES) expect(CANOPY_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
    for (const r of RIVAL_ROSTER) expect(CANOPY_FLAVOUR[r]?.length, r).toBeGreaterThan(0);
  });

  it.each(CANOPY_SCENES.map((s) => [s.id, s] as const))('%s keeps within the box budget (≤ 6)', (_id, s) => {
    expect(longestRun(s.script).max).toBeLessThanOrEqual(6);
  });

  it('the budget check counts what it should', () => {
    const say = { cmd: 'say', speaker: 'x', lines: ['a'] } as EventCmd;
    expect(longestRun([say, say, say]).max).toBe(3);
    expect(longestRun([say, { cmd: 'choose', options: ['a', 'b'], branches: [[say], []] }, say]).max).toBe(2);
    expect(longestRun([say, when('x', [say, say]), say]).max).toBe(4);
  });
});

describe('Canopy lines', () => {
  const scenes: StoryScene[] = [...CANOPY_SCENES];
  const deny = loadDenylist();

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it('flavour lines and speaker notes pass the tone lint and the name scan', () => {
    for (const box of Object.values(CANOPY_FLAVOUR)) {
      expect(
        lintScriptTone([{ cmd: 'say', speaker: 'x', lines: [...box] }], { banned: STORY_BANNED_WORDS }),
      ).toEqual([]);
      expect(scanText(box.join('\n'), deny)).toEqual([]);
    }
    expect(scanText(JSON.stringify(CANOPY_SPEAKERS), deny)).toEqual([]);
    expect(scanText(JSON.stringify(CANOPY_OBJECTIVE_TEXT), deny)).toEqual([]);
  });

  it('names no other standard region', () => {
    const names = ['tidewater', 'terrace', 'starwell', 'fjord'];
    const texts = [
      ...scenes.flatMap((s) => sayBoxes(s.script).map((b) => [s.id, b.lines.join(' ')] as const)),
      ...Object.entries(CANOPY_FLAVOUR).map(([r, l]) => [r, l.join(' ')] as const),
    ];
    for (const [id, t] of texts) for (const n of names) expect(t.toLowerCase(), id).not.toContain(n);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });

  it('never has the player capture the Loom’s guardian (bible §1 rule 6)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\b(catch|captur)/i);
  });
});

describe('Canopy spine (S5 acceptance)', () => {
  it.each([0, 1, 2, 3, 4])('plays in full at count %i', (k) => {
    const order = orderAt(k);
    for (const seed of [1, 7, 42, 20261207]) {
      const run = playUntilCanopy(order, seed);
      const at = `count ${k}, seed ${seed}`;
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), `${at}: ${id}`).toBe(true);
      expect(flagOf(run.ctx, CN.storyDone), at).toBe(true);
      expect(flagOf(run.ctx, CN.championship), at).toBe(true);
      expect(flagOf(run.ctx, CN.handoffDone), at).toBe(true);
      expect(run.ctx.story.clues, at).toContain(CANOPY_CLUE);

      const beatsHere = run.events.filter((e) => e.k === 'beat' && e.regionId === 'canopy');
      expect(beatsHere, at).toHaveLength(3);
      expect(
        run.engine.schedule.beats
          .filter((b) => b.index === k + 1)
          .map((b) => b.slot)
          .sort(),
        at,
      ).toEqual(['arrival', 'mid', 'preChampionship'].sort());
      for (const e of beatsHere) {
        if (e.k !== 'beat') continue;
        expect(flagOf(run.ctx, `canopy-flavour-${e.rivalId}`), `${at}: ${e.rivalId}`).toBe(true);
        expect(run.said.join('\n'), at).toContain(CANOPY_FLAVOUR[e.rivalId]?.[0]);
      }
      const silent = RIVAL_ROSTER.filter((r) => !beatsHere.some((e) => e.k === 'beat' && e.rivalId === r));
      for (const r of silent) expect(flagOf(run.ctx, `canopy-flavour-${r}`), `${at}: ${r}`).toBeUndefined();
    }
  });

  it('plays the same whichever option the player takes', () => {
    for (const k of [0, 3]) {
      const run = playUntilCanopy(orderAt(k), 20261207, (o) => o.length - 1);
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), id).toBe(true);
      expect(flagOf(run.ctx, CN.storyDone)).toBe(true);
    }
  });

  it('offers the first partner only when Canopy is the first region', () => {
    const first = playUntilCanopy(orderAt(0));
    expect(
      first.other.filter((c) => c.cmd === 'emit' && c.event === CANOPY_STARTER_OFFER_EVENT),
    ).toHaveLength(1);
    for (const k of [3, 4])
      expect(playUntilCanopy(orderAt(k)).other.filter((c) => c.cmd === 'emit')).toHaveLength(0);
  });

  it('greets by reputation tier', () => {
    const at = (k: number) => playUntilCanopy(orderAt(k)).said.join('\n');
    expect(at(0)).toContain('You’ll be the Atlas student.');
    expect(at(3)).toContain('Word climbs fast in the canopy.');
    expect(at(4)).toContain('The trainer from the rankings');
  });

  it('retries the guardian after a loss, and the Loom stops only on a win', () => {
    const engine = StoryEngine.create(canopyStory(), testRng(3));
    let loseGuardian = true;
    const host: StoryHost = {
      choose: () => 0,
      battle: (c) => {
        if (c.trainer === CANOPY_TRAINERS.guardian && loseGuardian) {
          loseGuardian = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx, host);
    engine.enterRegion(ctx, 'canopy', 1);
    expect(engine.playEligible(ctx, host)).not.toContain('canopy-guardian');
    expect(flagOf(ctx, CN.clue)).toBe(true);
    expect(flagOf(ctx, CN.loomStopped)).toBeUndefined();
    engine.playEligible(ctx, host);
    expect(flagOf(ctx, CN.loomStopped)).toBe(true);
    expect(flagOf(ctx, CN.storyDone)).toBe(true);
  });

  it('plays every region order to the epilogue with Canopy’s real scenes', () => {
    const engine = StoryEngine.create(canopyStory(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(
        run.events.filter((e) => e.k === 'beat' && e.regionId === 'canopy'),
        label,
      ).toHaveLength(3);
    }
  });
});

describe('Canopy’s scenes as world triggers', () => {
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

  /** Fires each scene's hook in spine order on the world's script engine. */
  async function walk(starterChosen: boolean) {
    const said: string[] = [];
    const flags: FlagState = starterChosen ? { ['slice-starter-chosen' as FlagId]: true } : {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: canopyStoryTriggers({ starterChosenFlag: 'slice-starter-chosen' }) as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    const fire = async (id: string) => {
      const h = CANOPY_STORY_HOOKS.find((x) => x.id === id);
      if (!h) throw new Error(id);
      if (h.on === 'enterArea') engine.enterArea(h.areaId);
      else engine.interact(h.areaId, h.target);
      await engine.idle();
    };
    for (const s of SPINE) await fire(CANOPY_SCENE_HOOKS[s] as string);
    return { flags, said };
  }

  it('plays the spine to the handoff at its hooks', async () => {
    const { flags, said } = await walk(false);
    for (const f of [CN.storyDone, CN.championship, CN.handoffDone]) expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    // The region intro's title card opens the arrival; then the gate ranger greets the player.
    expect(said[0]).toBe(`${CANOPY_TITLE_CARD.title}: ${CANOPY_TITLE_CARD.line}`);
    expect(said[1]).toMatch(/^Ranger Oriel Fenn: /);
    expect(flags[CANOPY_INTRO_FLAG as FlagId]).toBe(true);
    expect(said.join('\n')).toContain('It picked you as much as you picked it');
  });

  it('skips the first-partner lines once the game has given the starter', async () => {
    const { flags, said } = await walk(true);
    expect(flags[CN.storyDone as FlagId]).toBe(true);
    expect(said.join('\n')).not.toContain('It picked you');
  });

  it('shows speakers by name', () => {
    const script = withSpeakerNames(CANOPY_SCENES[0]?.script ?? [], canopySpeakerName);
    const speakers = sayBoxes(script).map((b) => b.speaker as string);
    expect(speakers.some((x) => /^[a-z-]+$/.test(x))).toBe(false);
  });
});
