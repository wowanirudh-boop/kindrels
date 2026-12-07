/**
 * Starwell's story (track S5; planning/tracks/S5.md acceptance): the full five-beat spine plays
 * at counts 0, 3 and 4 (and at count 7, a post-story revisit), sets `story:starwell:done`
 * (`starwell-story-done`), gives the `star-chart` clue and fills all three rival slots from the
 * scheduler. Every scene is bound to a hook in a real Starwell area that the region's own items
 * reach; no scene runs more than six boxes before the player acts again; every line passes the
 * tone lint and the name scan. The scenes are dropped into the stub story data next to
 * Tidewater's real ones, so the same data also plays every one of the 120 region orders.
 */
import { describe, expect, it } from 'vitest';
import { STARWELL_REGION } from '../../../content/regions/starwell/region';
import {
  CONFESSION_FLAG,
  STARTER_OFFER_EVENT,
  STARWELL_CLUE,
  STARWELL_FLAVOUR,
  STARWELL_HOOK_IDS,
  STARWELL_OBJECTIVE_TEXT,
  STARWELL_OBJECTIVES,
  STARWELL_SCENE_HOOKS,
  STARWELL_SCENES,
  STARWELL_SPEAKERS,
  STARWELL_STORY,
  STARWELL_TRAINERS,
  SW,
  speakerName,
  starwellStoryTriggers,
} from '../../../content/regions/starwell/story';
import { STARWELL_STORY_HOOKS } from '../../../content/regions/starwell/world/scripts';
import {
  TIDEWATER_OBJECTIVES,
  TIDEWATER_SCENES,
  TIDEWATER_STORY,
} from '../../../content/regions/tidewater/story';
import { CAST } from '../../../content/story/cast';
import { CHAPTER_0, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { STORY_COUNT } from '../../../content/story/hub/script';
import { RIVAL_ROSTER } from '../../../content/story/rivals';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import {
  type AreaId,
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
import { checkReachability } from '../../../src/engine/world/validate';
import { loadDenylist, scanText } from '../../../tools/namescan/scan.mjs';
import { permutations } from '../../fixtures/story/fixtureStory';
import { testRng } from '../../fixtures/story/rng';
import { allAreas } from '../world/allAreas';
import { stubStory } from './stubStory';

/** A flag's value by its plain id. */
const flagOf = (ctx: StoryContext, flag: string) => ctx.flags[flag as FlagId];

/** The stub story with chapter 0, Tidewater and Starwell replaced by the real scenes. */
function realStory(): StoryData {
  const stub = stubStory();
  const real = [...CHAPTER_0_SCENES, ...TIDEWATER_SCENES, ...STARWELL_SCENES];
  const ours = new Set<string>(real.map((s) => s.id));
  const dropped = (id: string) =>
    ours.has(id) || id === 'hub-chapter-0' || id.startsWith('tidewater-') || id.startsWith('starwell-');
  const gates: Record<string, StoryData['regions'][number]> = {
    tidewater: TIDEWATER_STORY.gate,
    starwell: STARWELL_STORY.gate,
  };
  return {
    ...stub,
    scenes: [
      ...CHAPTER_0_SCENES,
      ...stub.scenes.filter((s) => !dropped(s.id)),
      ...TIDEWATER_SCENES,
      ...STARWELL_SCENES,
    ],
    chapters: [CHAPTER_0, ...stub.chapters.filter((c) => c.chapter !== 0)],
    regions: stub.regions.map((g) => gates[g.regionId] ?? g),
    objectives: [
      ...TIDEWATER_OBJECTIVES,
      ...STARWELL_OBJECTIVES,
      ...stub.objectives.filter((o) => o.scope !== 'tidewater' && o.scope !== 'starwell'),
    ],
  };
}

const SPINE = [
  'starwell-arrival',
  'starwell-caravan',
  'starwell-claim',
  'starwell-observatory',
  'starwell-guardian-wakes',
  'starwell-star-chart',
  'starwell-confrontation',
  'starwell-resolution',
  'starwell-championship',
  'starwell-handoff',
];

/** One recorded step of play: a box, a player act (choice, battle, partner offer) or a scene end. */
type Step = { k: 'say'; text: string } | { k: 'act' } | { k: 'end'; sceneId: string };

interface Run {
  ctx: StoryContext;
  events: StoryEvent[];
  other: EventCmd[];
  said: string[];
  steps: Step[];
  engine: StoryEngine;
}

function host(
  run: Pick<Run, 'events' | 'other' | 'said' | 'steps'>,
  pick: (o: string[]) => number,
): StoryHost {
  return {
    say: (c) => {
      const text = c.lines.join(' ');
      run.said.push(text);
      run.steps.push({ k: 'say', text });
    },
    choose: (c) => {
      run.steps.push({ k: 'act' });
      return pick(c.options);
    },
    battle: () => {
      run.steps.push({ k: 'act' });
      return 'won';
    },
    other: (c) => {
      run.other.push(c);
      if (c.cmd === 'emit') run.steps.push({ k: 'act' });
    },
    event: (e) => {
      run.events.push(e);
      if (e.k === 'scene') run.steps.push({ k: 'end', sceneId: e.sceneId });
    },
  };
}

/** Plays the hub and then the standard regions in `order`, up to and including Starwell. */
function playUntilStarwell(
  order: readonly RegionId[],
  seed = 20261207,
  pick: (options: string[]) => number = () => 0,
): Run {
  const engine = StoryEngine.create(realStory(), testRng(seed));
  const rec = {
    events: [] as StoryEvent[],
    other: [] as EventCmd[],
    said: [] as string[],
    steps: [] as Step[],
  };
  const h = host(rec, pick);
  const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
  engine.enterHub(ctx, h);
  for (const [i, region] of order.entries()) {
    engine.enterRegion(ctx, region, i + 1);
    if (region === 'starwell') {
      rec.said.length = 0;
      rec.other.length = 0;
      rec.steps.length = 0;
    }
    engine.playEligible(ctx, h);
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    if (region === 'starwell') break;
    ctx.count++;
    engine.enterHub(ctx, h);
  }
  return { ctx, ...rec, engine };
}

const others = STANDARD_REGION_IDS.filter((r) => r !== 'starwell');
/** Region orders that put Starwell at completed-region counts 0, 3 and 4. */
const AT_COUNT: Record<number, RegionId[]> = {
  0: ['starwell', ...others],
  3: [others[0], others[1], others[2], 'starwell', others[3]] as RegionId[],
  4: [...others, 'starwell'],
};

/** The longest run of boxes, per scene, between two player acts (rival beats count to the scene). */
function longestRuns(steps: readonly Step[]): Map<string, number> {
  const out = new Map<string, number>();
  let run = 0;
  let worst = 0;
  for (const s of steps) {
    if (s.k === 'say') worst = Math.max(worst, ++run);
    else if (s.k === 'act') run = 0;
    else {
      if (s.sceneId.startsWith('starwell-')) out.set(s.sceneId, Math.max(out.get(s.sceneId) ?? 0, worst));
      run = 0;
      worst = 0;
    }
  }
  return out;
}

describe('Starwell story data', () => {
  it('lints clean inside the full story data', () => {
    expect(lintStory(realStory())).toEqual([]);
  });

  it('builds only commands the story engine reads, plus the starter event', () => {
    for (const s of STARWELL_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'emit') expect(c.event).toBe(STARTER_OFFER_EVENT);
        else expect(asStoryCmd(c), `${s.id}: ${c.cmd}`).not.toBeNull();
      });
  });

  it('reads and sets only its own flags, the count, the rivals’ beat flags and one hub flag', () => {
    const ok = /^(starwell-|rival-[a-z]+-beat-[123]$|story-count$|hub-chapter-4-done$)/;
    expect(CONFESSION_FLAG).toBe('hub-chapter-4-done');
    for (const s of STARWELL_SCENES) {
      expect(s.id.startsWith('starwell-')).toBe(true);
      const text = JSON.stringify(s);
      for (const m of text.matchAll(/"(?:when|flag)":"([^"]+)"/g)) {
        const flags = (m[1] ?? '').match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [];
        for (const f of flags) if (f !== 'true') expect(f, s.id).toMatch(ok);
      }
      for (const f of s.sets) expect(String(f), s.id).toMatch(/^starwell-/);
    }
  });

  it('reads the hub flag only in an optional block', () => {
    for (const s of STARWELL_SCENES) {
      expect(s.when, s.id).not.toContain(CONFESSION_FLAG);
      walkScript(s.script, (c) => {
        if (c.cmd === 'if' && String(c.when).includes(CONFESSION_FLAG)) {
          expect(c.else, s.id).toBeUndefined();
          const inner = JSON.stringify(c.then);
          expect(inner).not.toMatch(/setFlag|clearFlag|battle|story\./);
        }
      });
    }
  });

  it('names only cast members and its own minor speakers', () => {
    const known = new Set<string>([...CAST.map((c) => c.id), ...STARWELL_SPEAKERS.map((s) => s.id)]);
    for (const s of STARWELL_SCENES)
      for (const b of sayBoxes(s.script)) expect(known.has(b.speaker), `${s.id}: ${b.speaker}`).toBe(true);
    for (const sp of STARWELL_SPEAKERS) {
      expect(sp.id).toMatch(CONTENT_ID_PATTERN);
      expect(sp.voiceNote.length).toBeGreaterThan(40);
      expect(CAST.some((c) => c.id === sp.id)).toBe(false);
      expect(speakerName(sp.id)).toBe(sp.name);
    }
    expect(speakerName('quell')).toBe('Director Amara Quell');
  });

  it('gives the local leads the scenes, and shows the global faction only through “S.”', () => {
    const speakers = new Set(
      STARWELL_SCENES.flatMap((s) => sayBoxes(s.script).map((b) => String(b.speaker))),
    );
    for (const lead of ['quell', 'moreno']) expect(speakers.has(lead), lead).toBe(true);
    for (const hidden of ['strand', 'kael', 'ashdown']) expect(speakers.has(hidden), hidden).toBe(false);
    const all = STARWELL_SCENES.flatMap((s) => sayBoxes(s.script).map((b) => b.lines.join(' '))).join('\n');
    expect(all).toContain('“S.”');
    for (const word of ['Strand', 'Ascendancy', 'Halo Spire', 'Rootstock', 'resonance'])
      expect(all, word).not.toContain(word);
  });

  it('binds every scene to a named hook of the region track', () => {
    for (const s of STARWELL_SCENES) expect(STARWELL_HOOK_IDS).toContain(STARWELL_SCENE_HOOKS[s.id]);
    expect(Object.keys(STARWELL_SCENE_HOOKS).sort()).toEqual(STARWELL_SCENES.map((s) => s.id).sort());
    const declared = STARWELL_STORY_HOOKS.map((h) => h.id);
    for (const id of STARWELL_HOOK_IDS) expect(declared, id).toContain(id);
    // Every hook the region track left is used.
    expect([...STARWELL_HOOK_IDS].sort()).toEqual([...declared].sort());
  });

  it('names its battles by trainer id only, with content ids', () => {
    const trainers: string[] = [];
    for (const s of STARWELL_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle') trainers.push(String(c.trainer));
      });
    expect(trainers.sort()).toEqual(Object.values(STARWELL_TRAINERS).sort());
    for (const t of trainers) expect(t).toMatch(CONTENT_ID_PATTERN);
  });

  it('fights the tomb guardian as a boss and never captures it', () => {
    const kinds: string[] = [];
    for (const s of STARWELL_SCENES)
      walkScript(s.script, (c) => {
        if (c.cmd === 'battle' && c.trainer === STARWELL_TRAINERS.tombGuardian) kinds.push(String(c.kind));
      });
    expect(kinds).toEqual(['boss']);
    const text = JSON.stringify(STARWELL_SCENES).toLowerCase();
    expect(text).not.toMatch(/\bcaptur|\bcatch|\borb\b/);
  });

  it('has an English line for every objective and a flavour line for every rival', () => {
    for (const o of STARWELL_OBJECTIVES) expect(STARWELL_OBJECTIVE_TEXT[o.text], o.id).toBeTruthy();
    for (const r of RIVAL_ROSTER) expect(STARWELL_FLAVOUR[r]?.length, r).toBeGreaterThan(0);
  });
});

describe('Starwell scenes in the world', () => {
  const AREAS = allAreas();
  const reach = checkReachability(STARWELL_REGION, AREAS as Map<AreaId, never>);

  it.each(STARWELL_SCENES.map((s) => [s.id] as const))(
    '%s plays at a hook the region’s items reach',
    (id) => {
      const hook = STARWELL_STORY_HOOKS.find((h) => h.id === STARWELL_SCENE_HOOKS[id]);
      expect(hook, id).toBeDefined();
      if (!hook) return;
      const area = AREAS.get(hook.areaId as AreaId);
      expect(area?.meta.regionId, id).toBe('starwell');
      const tiles = reach.reached.get(hook.areaId as AreaId);
      expect(tiles?.size ?? 0, id).toBeGreaterThan(0);
      if (hook.on === 'interact' && area) {
        const o = area.objects.find((x) => x.id === hook.target);
        expect(o, `${id}: ${hook.target}`).toBeDefined();
        const near = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx = 0, dy = 0]) => tiles?.has(((o?.y ?? 0) + dy) * area.width + (o?.x ?? 0) + dx));
        expect(near, `${id}: ${hook.target} can be faced`).toBe(true);
      }
    },
  );

  it('sends each objective to the area of the scene that completes it', () => {
    const areaOfScene = (id: string) =>
      STARWELL_STORY_HOOKS.find((h) => h.id === STARWELL_SCENE_HOOKS[id])?.areaId;
    const setter = (flag: string) => STARWELL_SCENES.find((s) => s.sets.includes(flag as FlagId))?.id;
    for (const o of STARWELL_OBJECTIVES) {
      const first = String(o.done).split(' ')[0] ?? '';
      const sceneId = setter(first);
      expect(sceneId, o.id).toBeDefined();
      expect(o.at, o.id).toBe(areaOfScene(sceneId ?? ''));
    }
  });
});

describe('Starwell lines', () => {
  const scenes: StoryScene[] = [...STARWELL_SCENES];
  const deny = loadDenylist();

  it.each(scenes.map((s) => [s.id, s] as const))('%s passes the tone lint and the name scan', (_id, s) => {
    expect(lintScriptTone(s.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    expect(scanText(JSON.stringify(s, null, 1), deny)).toEqual([]);
  });

  it('flavour lines, speakers and objectives pass the tone lint and the name scan', () => {
    for (const box of Object.values(STARWELL_FLAVOUR)) {
      expect(
        lintScriptTone([{ cmd: 'say', speaker: 'x', lines: [...box] }], { banned: STORY_BANNED_WORDS }),
      ).toEqual([]);
      expect(scanText(box.join('\n'), deny)).toEqual([]);
    }
    expect(scanText(JSON.stringify(STARWELL_SPEAKERS, null, 1), deny)).toEqual([]);
    expect(scanText(JSON.stringify(STARWELL_OBJECTIVE_TEXT, null, 1), deny)).toEqual([]);
  });

  it('names no other standard region', () => {
    const names = ['tidewater', 'terrace', 'fjord', 'canopy', 'delta'];
    const boxes = [
      ...scenes.flatMap((s) => sayBoxes(s.script).map((b) => [s.id, b.lines.join(' ')] as const)),
      ...Object.entries(STARWELL_FLAVOUR).map(([r, l]) => [r, l.join(' ')] as const),
    ];
    for (const [id, text] of boxes) for (const n of names) expect(text.toLowerCase(), id).not.toContain(n);
  });

  it('never tells the player they cannot heal (owner answer M1 d)', () => {
    for (const s of scenes)
      for (const b of sayBoxes(s.script)) expect(b.lines.join(' '), s.id).not.toMatch(/\bheal/i);
  });
});

describe('Starwell spine (S5 acceptance)', () => {
  it.each([0, 3, 4])('plays in full at count %i', (count) => {
    const order = AT_COUNT[count] ?? [];
    for (const seed of [1, 7, 42, 20261207]) {
      const run = playUntilStarwell(order, seed);
      const at = `count ${count}, seed ${seed}`;
      expect(order.indexOf('starwell'), at).toBe(count);
      for (const id of SPINE) expect(run.engine.isSeen(run.ctx, id as never), `${at}: ${id}`).toBe(true);
      expect(flagOf(run.ctx, SW.storyDone), at).toBe(true);
      expect(flagOf(run.ctx, SW.championship), at).toBe(true);
      expect(flagOf(run.ctx, SW.handoffDone), at).toBe(true);
      expect(run.ctx.story.clues, at).toContain(STARWELL_CLUE);

      const beatsHere = run.events.filter((e) => e.k === 'beat' && e.regionId === 'starwell');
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
        expect(flagOf(run.ctx, `starwell-flavour-${e.rivalId}`), `${at}: ${e.rivalId}`).toBe(true);
        expect(run.said.join('\n'), at).toContain(STARWELL_FLAVOUR[e.rivalId]?.[0]);
      }
      const silent = RIVAL_ROSTER.filter((r) => !beatsHere.some((e) => e.k === 'beat' && e.rivalId === r));
      for (const r of silent) expect(flagOf(run.ctx, `starwell-flavour-${r}`), `${at}: ${r}`).toBeUndefined();
    }
  });

  it('plays every scene, town arrivals included, at count 0', () => {
    const run = playUntilStarwell(AT_COUNT[0] ?? []);
    for (const s of STARWELL_SCENES) expect(run.engine.isSeen(run.ctx, s.id), s.id).toBe(true);
  });

  it('plays in full at count 7, a revisit after the story, with no rival slots to fill', () => {
    const engine = StoryEngine.create(realStory(), testRng(5));
    const rec = {
      events: [] as StoryEvent[],
      other: [] as EventCmd[],
      said: [] as string[],
      steps: [] as Step[],
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 7, location: 'hub', index: null };
    engine.enterRegion(ctx, 'starwell', 8);
    engine.playEligible(
      ctx,
      host(rec, () => 1),
    );
    for (const id of SPINE) expect(engine.isSeen(ctx, id as never), id).toBe(true);
    expect(flagOf(ctx, SW.storyDone)).toBe(true);
    expect(ctx.story.clues).toContain(STARWELL_CLUE);
    expect(rec.other.filter((c) => c.cmd === 'emit')).toHaveLength(0);
    expect(rec.said.join('\n')).toContain('From the rankings, at my well!');
    for (const r of RIVAL_ROSTER) expect(flagOf(ctx, `starwell-flavour-${r}`), r).toBeUndefined();
  });

  it('keeps every scene within the budget: at most six boxes before the player acts again', () => {
    for (const count of [0, 3, 4])
      for (const seed of [1, 7, 42, 20261207])
        for (const option of [0, 1, 2]) {
          const run = playUntilStarwell(AT_COUNT[count] ?? [], seed, (o) => Math.min(option, o.length - 1));
          const runs = longestRuns(run.steps);
          for (const id of SPINE) expect(runs.has(id), id).toBe(true);
          for (const [id, n] of runs)
            expect(n, `count ${count}, seed ${seed}, option ${option}: ${id}`).toBeLessThanOrEqual(6);
        }
  });

  it('offers the first partner only when Starwell is the first region', () => {
    const first = playUntilStarwell(AT_COUNT[0] ?? []);
    expect(first.other.filter((c) => c.cmd === 'emit' && c.event === STARTER_OFFER_EVENT)).toHaveLength(1);
    for (const count of [3, 4]) {
      const later = playUntilStarwell(AT_COUNT[count] ?? []);
      expect(
        later.other.filter((c) => c.cmd === 'emit'),
        `count ${count}`,
      ).toHaveLength(0);
    }
  });

  it('greets by reputation tier', () => {
    const at = (count: number) => playUntilStarwell(AT_COUNT[count] ?? []).said.join('\n');
    expect(at(0)).toContain('You’re the Atlas student.');
    expect(at(3)).toContain('The caravans talk.');
    expect(at(4)).toContain('From the rankings, at my well!');
  });

  it('wonders about the buyer only once the confession chapter has played', () => {
    const line = 'Does that letter mean something to you?';
    expect(playUntilStarwell(AT_COUNT[0] ?? []).said.join('\n')).not.toContain(line);
    expect(playUntilStarwell(AT_COUNT[3] ?? []).said.join('\n')).not.toContain(line);
    expect(playUntilStarwell(AT_COUNT[4] ?? []).said.join('\n')).toContain(line);
  });

  it('records exactly one stance, even when the guardian battle is lost and retried', () => {
    const engine = StoryEngine.create(realStory(), testRng(3));
    let pick = 0;
    let lose = true;
    const h: StoryHost = {
      choose: () => pick,
      battle: (c) => {
        if (c.trainer === STARWELL_TRAINERS.tombGuardian && lose) {
          lose = false;
          return 'lost';
        }
        return 'won';
      },
    };
    const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
    engine.enterHub(ctx, h);
    engine.enterRegion(ctx, 'starwell', 1);
    expect(engine.playEligible(ctx, h)).not.toContain('starwell-confrontation');
    expect(flagOf(ctx, SW.heard)).toBe(true);
    expect(flagOf(ctx, SW.guardianCalmed)).toBeUndefined();
    expect(flagOf(ctx, SW.storyDone)).toBeUndefined();
    pick = 1;
    engine.playEligible(ctx, h);
    expect(flagOf(ctx, SW.opposed)).toBe(true);
    expect(flagOf(ctx, SW.heard)).toBeUndefined();
    expect(flagOf(ctx, SW.storyDone)).toBe(true);
  });

  it('plays every region order to the epilogue with Starwell’s real scenes', () => {
    const engine = StoryEngine.create(realStory(), testRng(20261207));
    for (const order of permutations([...STANDARD_REGION_IDS])) {
      const run = playthrough(engine, order);
      const label = order.join(' ');
      expect(run.stuck, label).toBeNull();
      expect(run.reachedEpilogue, label).toBe(true);
      expect(run.objectivesLeftOpen, label).toEqual([]);
      expect(run.context.story.clues, label).toContain(STARWELL_CLUE);
      expect(
        run.events.filter((e) => e.k === 'beat' && e.regionId === 'starwell'),
        label,
      ).toHaveLength(3);
    }
  });

  it('uses the runtime’s count in its gates', () => {
    expect(JSON.stringify(STARWELL_SCENES)).toContain(STORY_COUNT);
  });
});

describe('Starwell’s scenes as world triggers', () => {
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
      triggers: starwellStoryTriggers({ starterChosenFlag: 'slice-starter-chosen' }) as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    const fire = async (id: string) => {
      const h = STARWELL_STORY_HOOKS.find((x) => x.id === id);
      if (!h) throw new Error(id);
      if (h.on === 'enterArea') engine.enterArea(h.areaId);
      else engine.interact(h.areaId, h.target);
      await engine.idle();
    };
    for (const id of SPINE.map((s) => STARWELL_SCENE_HOOKS[s] as string)) await fire(id);
    return { flags, said };
  }

  it('plays the spine to the handoff at its hooks', async () => {
    const { flags, said } = await walk(false);
    for (const f of [SW.storyDone, SW.championship, SW.handoffDone]) expect(flags[f as FlagId], f).toBe(true);
    for (const id of SPINE) expect(flags[`${id}-seen` as FlagId], id).toBe(true);
    expect(said[0]).toMatch(/^Oasis keeper: /);
    expect(said.join('\n')).toContain('It came to you on its own.');
    expect(said.some((s) => /^[a-z-]+: /.test(s))).toBe(false);
  });

  it('skips the first-partner lines once the game has given the starter', async () => {
    const { flags, said } = await walk(true);
    expect(flags[SW.storyDone as FlagId]).toBe(true);
    expect(said.join('\n')).not.toContain('It came to you on its own.');
  });

  it('does not replay a scene at its hook', async () => {
    const said: string[] = [];
    const flags: FlagState = {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said),
      flags,
      quests: {},
      triggers: starwellStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    engine.enterArea('oasis-rest');
    await engine.idle();
    const n = said.length;
    engine.enterArea('oasis-rest');
    await engine.idle();
    expect(n).toBeGreaterThan(0);
    expect(said).toHaveLength(n);
  });
});
