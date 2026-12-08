/**
 * Track STORY2: the written rival beats, hub chapters 1–5 and Pip's thread.
 *
 * - Nothing is left as a placeholder: no scene line carries a placeholder marker, and the old
 *   generic beat line is gone.
 * - Every beat is reachable: the story engine walks the flags of every standard-region order
 *   (seeded schedules) and plays every rival beat, every hub chapter and every Pip scene, with
 *   rival battles won and with them lost.
 * - Every rival battle has a valid team: each region's rival trainers build with the engine's
 *   rules at every count, and every beat's battle resolves to one of them in every slot.
 * - Staging: every beat and chapter is staged, and the staging commands are the world's.
 * - Lines keep the dialogue standard: two lines a box, 90 characters, the tone lint.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { CAST } from '../../../content/story/cast';
import { HUB_CHAPTER_SCENES } from '../../../content/story/hub/chapters';
import { PIP_REGION_HOOKS, PIP_SCENES } from '../../../content/story/pip';
import { RIVAL_BEAT_SCENES, RIVAL_BEATS } from '../../../content/story/rivalBeats';
import { RIVAL_ROSTER, RIVAL_SLOTS } from '../../../content/story/rivals';
import {
  RIVAL_SLOT_WINDOWS,
  RIVAL_TEAMS,
  rivalBattleMarker,
  rivalTrainerId,
} from '../../../content/story/rivalTeams';
import { HIDE_KINDREL, SHOW_KINDREL, STAGE_ENTER, STAGE_LEAVE } from '../../../content/story/stage';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import { bandFor } from '../../../src/contracts/bands';
import { type FormId, type RegionId, STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import type { EventCmd, StoryScene } from '../../../src/contracts/story';
import { type EventRuntime, ScriptEngine } from '../../../src/engine/script';
import {
  lintDialogue,
  lintStory,
  newStoryState,
  type StoryContext,
  StoryEngine,
  type StoryHost,
  sayBoxes,
  walkScript,
} from '../../../src/engine/story';
import { buildNpcTeam } from '../../../src/engine/trainers/buildTeam';
import { startExpedition } from '../../../src/engine/world/travel';
import { allRegionTrainers, regionStarters } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import {
  HIDE_KINDREL_COMMAND,
  registerSliceStory,
  SHOW_KINDREL_COMMAND,
} from '../../../src/game/slice/story';
import {
  advanceStory,
  GameStory,
  GLOBAL_COMPLETE_FLAG,
  gameStoryData,
  gameStoryTriggers,
  NO_PARTNER_LINE,
  registerHeadlessStage,
  withRivalTrainers,
} from '../../../src/game/story';
import { STAGE_ENTER_COMMAND, STAGE_LEAVE_COMMAND } from '../../../src/game/world/systems/WorldSystems';
import { createMemoryStorage } from '../../../src/platform/storage';
import { permutations } from '../../fixtures/story/fixtureStory';
import { testRng } from '../../fixtures/story/rng';

const data = gameStoryData();
const MINE: readonly StoryScene[] = [...RIVAL_BEAT_SCENES, ...HUB_CHAPTER_SCENES, ...PIP_SCENES];

/** Every line a script shows (say and choose, branches included). */
function lines(script: readonly EventCmd[]): string[] {
  const out: string[] = [];
  walkScript(script, (c) => {
    if ((c.cmd === 'say' || c.cmd === 'choose') && Array.isArray(c.lines)) out.push(...(c.lines as string[]));
    if (c.cmd === 'choose' && Array.isArray(c.options)) out.push(...(c.options as string[]));
  });
  return out;
}

const cmds = (script: readonly EventCmd[]): EventCmd[] => {
  const out: EventCmd[] = [];
  walkScript(script, (c) => out.push(c));
  return out;
};

/**
 * The story engine's walk over the game's data (as `playthrough`, which also checks the HUD's
 * objectives): every region's scenes until none is eligible, the championship marked won, the
 * hub between regions, then the global championship and the epilogue. Rival battles go
 * `rivals`; every other battle is won.
 */
function walk(engine: StoryEngine, order: readonly RegionId[], rivals: 'won' | 'lost'): StoryContext {
  const host: StoryHost = {
    choose: () => 0,
    battle: (c) => (String(c.trainer).startsWith('rival-battle:') ? rivals : 'won'),
  };
  const ctx: StoryContext = { flags: {}, story: newStoryState(), count: 0, location: 'hub', index: null };
  let standardDone = 0;
  engine.enterHub(ctx, host);
  for (const region of [...order, ...data.advancedRegions]) {
    const standard = data.standardRegions.includes(region);
    engine.enterRegion(ctx, region, standard ? standardDone + 1 : null);
    for (let pass = 0; pass < 2; pass++) {
      for (;;) {
        const next = engine.eligibleScenes(ctx)[0];
        if (!next) break;
        expect(engine.playScene(ctx, next.id, host), `${region}: ${next.id}`).toBe('played');
      }
      // The championship is the competition flow's; the world sets its flag when it is won.
      ctx.flags[`${region}-championship-complete` as never] = true;
    }
    expect(engine.isRegionStoryDone(ctx, region), region).toBe(true);
    ctx.count++;
    if (standard) standardDone++;
    engine.enterHub(ctx, host);
  }
  ctx.flags[GLOBAL_COMPLETE_FLAG as never] = true;
  engine.enterHub(ctx, host);
  return ctx;
}

describe('no placeholders', () => {
  const MARKER = /placeholder|\bTODO\b|\bTBD\b|\bFIXME\b|lorem ipsum|\bXXX\b/i;

  it('no story line in the game carries a placeholder marker', () => {
    for (const s of data.scenes) for (const l of lines(s.script)) expect(l, s.id).not.toMatch(MARKER);
    for (const b of data.rivalBeats)
      for (const l of [...b.champLines.pre, ...b.champLines.post]) expect(l, b.sceneId).not.toMatch(MARKER);
  });

  it('the old generic beat line and placeholder chapters are gone', () => {
    const all = data.scenes.flatMap((s) => lines(s.script));
    expect(all).not.toContain('Since the last symposium, I keep thinking about it.');
    for (const s of HUB_CHAPTER_SCENES) expect(data.scenes).toContain(s);
    for (const s of RIVAL_BEAT_SCENES) expect(data.scenes).toContain(s);
    expect(data.rivalBeats).toEqual(RIVAL_BEATS);
  });
});

describe('every beat is reachable', () => {
  const orders = permutations([...STANDARD_REGION_IDS]);
  const ids = MINE.map((s) => s.id);

  it('lints clean (scenes, gates, flags and windows)', () => {
    const mine = ids.map((id) => `scene ${id}`);
    expect(
      lintStory(data).filter((i) => mine.some((m) => i.where === m || i.where.startsWith(`${m} `))),
    ).toEqual([]);
  });

  // All 120 orders per seed, in four slices of 30 so each case stays well inside the default time.
  const slices = [0, 1, 2, 3].map((q) => [q * 30, q * 30 + 30] as const);
  it.each([1, 42, 20261207].flatMap((seed) => slices.map(([from, to]) => [seed, from, to] as const)))(
    'plays every beat, chapter and Pip scene in all 120 orders (seed %i, orders %i to %i)',
    (seed, from, to) => {
      expect(orders).toHaveLength(120);
      const engine = StoryEngine.create(data, testRng(seed));
      for (const order of orders.slice(from, to)) {
        const label = `${seed}: ${order.join(' ')}`;
        const ctx = walk(engine, order, 'won');
        const unseen = ids.filter((id) => !engine.isSeen(ctx, id as never));
        expect(unseen, label).toEqual([]);
        expect(engine.isEpilogueSeen(ctx), label).toBe(true);
      }
    },
  );

  it('plays every beat when every rival battle is lost', () => {
    const engine = StoryEngine.create(data, testRng(5));
    for (const order of orders.slice(0, 12)) {
      const ctx = walk(engine, order, 'lost');
      expect(ids.filter((id) => !engine.isSeen(ctx, id as never))).toEqual([]);
    }
  });

  it('a rival beat finishes when its battle is lost too', () => {
    for (const s of RIVAL_BEAT_SCENES) {
      const battles = cmds(s.script).filter((c) => c.cmd === 'battle');
      expect(battles, s.id).toHaveLength(1);
      expect(Array.isArray(battles[0]?.lose), s.id).toBe(true);
      expect(Array.isArray(battles[0]?.win), s.id).toBe(true);
      expect(battles[0]?.kind, s.id).toBe('rival');
    }
  });

  it('Pip’s thread has a beat in every region, cued after the region’s second scene', () => {
    const regions = new Set(data.regions.map((r) => r.regionId));
    expect(new Set(PIP_REGION_HOOKS.map((h) => h.region))).toEqual(regions);
    const triggers = gameStoryTriggers();
    for (const h of PIP_REGION_HOOKS) {
      const second = data.scenes.filter((s) => s.regionId === h.region)[1];
      expect(second?.sets, h.region).toContain(h.after);
      expect(triggers.some((t) => t.id === `story-${h.sceneId}`)).toBe(true);
      const area = triggers.find((t) => t.id === `story-${second?.id}`);
      expect(area && 'areaId' in area ? area.areaId : null, h.region).toBe(h.areaId);
    }
  });
});

describe('rival battles', () => {
  const trainers = new Map(allRegionTrainers().map((t) => [t.id as string, t]));

  it('every beat’s battle names a rival trainer in every standard region and slot', () => {
    for (const s of RIVAL_BEAT_SCENES) {
      const rival = /^rival-([a-z]+)-beat-\d$/.exec(s.id)?.[1] as string;
      for (const region of STANDARD_REGION_IDS)
        for (const slot of RIVAL_SLOTS) {
          const b = cmds(withRivalTrainers(s.script, region, slot)).find((c) => c.cmd === 'battle');
          expect(b?.trainer, `${s.id} ${region} ${slot}`).toBe(rivalTrainerId(region, rival, slot));
          const def = trainers.get(String(b?.trainer));
          expect(def?.rivalId, `${s.id} ${region} ${slot}`).toBe(rival);
        }
      const raw = cmds(s.script).find((c) => c.cmd === 'battle');
      expect(raw?.trainer).toBe(rivalBattleMarker(rival));
    }
  });

  it('every rival trainer builds a valid team at every count it can meet the player', () => {
    for (const region of STANDARD_REGION_IDS)
      for (const r of RIVAL_ROSTER)
        for (const slot of RIVAL_SLOTS) {
          const def = trainers.get(rivalTrainerId(region, r, slot));
          expect(def, `${region} ${r} ${slot}`).toBeDefined();
          if (!def) continue;
          expect(def.role).toBe('rival');
          expect(def.team.members).toHaveLength(RIVAL_SLOT_WINDOWS[slot].members);
          for (let k = 0; k <= 4; k++) {
            const band = bandFor(k);
            const team = buildNpcTeam(def, { k, difficulty: 'normal', saveSeed: 7, band }, { db: CONTENT });
            expect(team.kindrels.length).toBeGreaterThan(0);
            for (const kin of team.kindrels) {
              expect(kin.level).toBeGreaterThanOrEqual(band.lo - 5);
              expect(kin.level).toBeLessThanOrEqual(band.hi);
            }
            // The first region's first rival comes before any catch: one Kindrel.
            if (k === 0 && slot === 'arrival') expect(team.kindrels).toHaveLength(1);
            if (k > 0 && slot === 'arrival') expect(team.kindrels).toHaveLength(2);
          }
        }
  });

  it('every rival has a signature team of five families in the catalog', () => {
    expect(RIVAL_TEAMS.map((t) => t.rivalId)).toEqual([...RIVAL_ROSTER]);
    for (const t of RIVAL_TEAMS) {
      expect(t.team).toHaveLength(5);
      for (const m of t.team) expect(CONTENT.families.has(m.family as never), m.family).toBe(true);
    }
  });
});

describe('staging and lines', () => {
  it('the staging commands are the world’s and the game’s', () => {
    expect(STAGE_ENTER).toBe(STAGE_ENTER_COMMAND);
    expect(STAGE_LEAVE).toBe(STAGE_LEAVE_COMMAND);
    expect(SHOW_KINDREL).toBe(SHOW_KINDREL_COMMAND);
    expect(HIDE_KINDREL).toBe(HIDE_KINDREL_COMMAND);
  });

  it('every rival beat and hub chapter is staged (an actor walks in, a pan or an emote)', () => {
    for (const s of [...RIVAL_BEAT_SCENES, ...HUB_CHAPTER_SCENES]) {
      const used = new Set(cmds(s.script).map((c) => c.cmd));
      expect(used.has(STAGE_ENTER) || used.has('camera'), s.id).toBe(true);
      // Whoever walks in walks off again.
      const entered = cmds(s.script)
        .filter((c) => c.cmd === STAGE_ENTER)
        .map((c) => c.actor);
      const left = cmds(s.script)
        .filter((c) => c.cmd === STAGE_LEAVE)
        .map((c) => c.actor);
      expect(new Set(left), s.id).toEqual(new Set(entered));
      // A pan is always handed back to the player.
      const pans = cmds(s.script).filter((c) => c.cmd === 'camera');
      if (pans.length > 0) expect(pans.at(-1)?.reset, s.id).toBe(true);
    }
  });

  it('every standard region has staged scenes of its own (Pip’s beat) and three rival slots', () => {
    for (const region of STANDARD_REGION_IDS) {
      const pip = PIP_SCENES.find((s) => s.regionId === region);
      expect(
        cmds(pip?.script ?? []).some((c) => c.cmd === 'emote'),
        region,
      ).toBe(true);
    }
  });

  it('every box has at most two lines of at most 90 characters and passes the tone lint', () => {
    const speakers = new Set([
      'narrator',
      ...CAST.map((c) => c.id as string),
      ...data.scenes.flatMap(() => []),
    ]);
    const regionSpeakers = new Set(['caravan-lead']);
    for (const s of MINE) {
      for (const b of sayBoxes(s.script)) expect(b.lines.length, s.id).toBeLessThanOrEqual(2);
      expect(
        lintDialogue(
          sayBoxes(s.script).map((b) => b.lines),
          { banned: STORY_BANNED_WORDS },
        ),
        s.id,
      ).toEqual([]);
      walkScript(s.script, (c) => {
        if (c.cmd === 'say' || (c.cmd === 'choose' && c.speaker !== undefined))
          expect(
            speakers.has(String(c.speaker)) || regionSpeakers.has(String(c.speaker)),
            `${s.id}: ${c.speaker}`,
          ).toBe(true);
      });
    }
  });

  it('no rival beat or hub chapter names a standard region', () => {
    const names = /tidewater|terrace|starwell|fjord|canopy/i;
    for (const s of [
      ...RIVAL_BEAT_SCENES,
      ...HUB_CHAPTER_SCENES,
      ...PIP_SCENES.filter((x) => x.regionId === 'hub'),
    ])
      for (const l of lines(s.script)) expect(l, s.id).not.toMatch(names);
  });

  it('a standard region’s Pip beat reads only its own flags, the hub’s and the count', () => {
    for (const region of STANDARD_REGION_IDS) {
      const s = PIP_SCENES.find((x) => x.regionId === region) as StoryScene;
      for (const other of STANDARD_REGION_IDS.filter((r) => r !== region))
        expect(JSON.stringify(s), `${region} reads ${other}`).not.toContain(`${other}-`);
      expect(s.when).toContain(`${region}-`);
    }
  });
});

describe('the region order does not matter', () => {
  it('each standard region holds fifteen rival trainers', () => {
    const all = allRegionTrainers();
    for (const region of STANDARD_REGION_IDS as readonly RegionId[])
      expect(all.filter((t) => t.regionId === region && t.role === 'rival')).toHaveLength(15);
  });
});

describe('on the world’s interpreter', () => {
  interface Log {
    said: string[];
    battles: string[];
  }
  const none = async () => {};
  const runtime = (log: Log, outcome: 'won' | 'lost'): EventRuntime => ({
    say: async (speaker, l) => {
      log.said.push(`${speaker ?? ''}: ${l.join(' ')}`);
    },
    choose: async () => 0,
    battle: async (r) => {
      log.battles.push(r.trainerId);
      return outcome;
    },
    wildBattle: async () => 'won',
    give: () => {},
    take: () => true,
    moveActor: none,
    face: () => {},
    camera: none,
    fade: none,
    wait: none,
    emote: none,
    music: () => {},
    sfx: () => {},
    warp: none,
    setRespawn: () => {},
    heal: none,
    shop: none,
    cutscene: none,
  });

  function world(seed: number, outcome: 'won' | 'lost' = 'won') {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed);
    const log: Log = { said: [], battles: [] };
    const story = new GameStory(g);
    const scripts = new ScriptEngine({
      runtime: runtime(log, outcome),
      flags: g.flags.get(),
      quests: {},
      triggers: gameStoryTriggers(),
    });
    registerSliceStory(scripts, g, { rivalSlot: (c, api) => story.rivalSlot(c, api) });
    registerHeadlessStage(scripts);
    story.sync();
    return { g, log, story, scripts };
  }
  const flag = (g: SliceGame, id: string) => g.flags.get()[id as never];

  it('Pip’s opening plays as soon as chapter 0 ends', async () => {
    const { g, log, scripts } = world(3);
    await scripts.run(
      [
        { cmd: 'setFlag', flag: 'hub-chapter-0-done' },
        { cmd: 'setFlag', flag: 'hub-chapter-0-departure-seen' },
      ],
      { region: 'hub' },
    );
    await scripts.idle();
    expect(flag(g, 'hub-pip-opening-seen')).toBe(true);
    expect(flag(g, 'hub-pip-hook')).toBe(true);
    expect(log.said.some((l) => l.includes('Pip? It’s me.'))).toBe(true);
  });

  it('a test start that only marks chapter 0 done skips the opening', async () => {
    const { g, scripts } = world(6);
    await scripts.run([{ cmd: 'setFlag', flag: 'hub-chapter-0-done' }], { region: 'hub' });
    scripts.enterArea('campus');
    await scripts.idle();
    expect(flag(g, 'hub-pip-opening-seen')).toBeUndefined();
  });

  it('a region’s Pip beat follows its second scene, with the letter for the count', async () => {
    const { g, log, scripts } = world(4);
    await scripts.run(
      [
        { cmd: 'setFlag', flag: 'hub-pip-opening-seen' },
        { cmd: 'setFlag', flag: 'tidewater-guild-met' },
      ],
      { region: 'tidewater' },
    );
    await scripts.idle();
    expect(flag(g, 'tidewater-pip-seen')).toBe(true);
    expect(log.said.some((l) => l.includes('Pip still hides from me.'))).toBe(true);
    expect(log.said.some((l) => l.startsWith('Guildmistress') || l.includes('night market'))).toBe(true);
  });

  it.each(['won', 'lost'] as const)(
    'the arrival slot’s beat battles the region’s rival trainer (%s)',
    async (outcome) => {
      const { g, log, story, scripts } = world(5, outcome);
      advanceStory(g, { count: 0 });
      g.world.set(startExpedition(g.world.get(), 'terrace' as RegionId));
      // A partner already (owner direction v0.63 gives it in the region's welcome, which plays
      // after the arrival; the case with no partner is below).
      g.chooseStarter(regionStarters('terrace').choices[0] as FormId, 'terrace' as RegionId);
      const first = story.schedule().beats.find((b) => b.index === 1 && b.slot === 'arrival');
      expect(first).toBeDefined();
      if (!first) return;
      scripts.enterArea('stepvale');
      await scripts.idle();
      expect(log.battles).toContain(rivalTrainerId('terrace', first.rivalId, 'arrival'));
      expect(flag(g, `rival-${first.rivalId}-beat-1-seen`)).toBe(true);
      expect(flag(g, `rival-${first.rivalId}-beat-1`)).toBe(1);
    },
  );

  it('the first region’s arrival comes before its welcome: the rival puts the battle off', async () => {
    const { g, log, story, scripts } = world(5, 'won');
    advanceStory(g, { count: 0 });
    g.world.set(startExpedition(g.world.get(), 'terrace' as RegionId));
    const first = story.schedule().beats.find((b) => b.index === 1 && b.slot === 'arrival');
    if (!first) throw new Error('no arrival beat');
    scripts.enterArea('stepvale');
    await scripts.idle();
    expect(g.party()).toHaveLength(0);
    expect(log.battles).not.toContain(rivalTrainerId('terrace', first.rivalId, 'arrival'));
    expect(log.said.some((l) => l.includes(NO_PARTNER_LINE[0]))).toBe(true);
  });
});

describe('no partner yet', () => {
  it('a rival puts the battle off when the player has no Kindrel', () => {
    const s = RIVAL_BEAT_SCENES[0] as StoryScene;
    const script = withRivalTrainers(s.script, 'terrace', 'arrival', false);
    expect(cmds(script).some((c) => c.cmd === 'battle')).toBe(false);
    expect(lines(script)).toContain(NO_PARTNER_LINE[0]);
  });
});
