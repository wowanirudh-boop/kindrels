/**
 * Track GAP-STORYIDS: every trainer a story battle names exists in the game's trainer db.
 *
 * A story `battle` against an id the db does not hold throws `unknown trainer` in the running
 * game (`SliceGame.trainer`), so the scene, and the game, stop. This walks every story script the
 * game runs and every battle id the regional championships build at run time:
 *
 * - every scene of the assembled story data (chapter 0, the hub chapters, every region's scenes,
 *   Pip's beats, the rivals' beats, chapter 9 and the epilogue);
 * - every story trigger as the world runs it (the region intros and the scene wrappers);
 * - every rival beat's battle marker, resolved for every standard region and rival slot the way
 *   the story runtime resolves it (`withRivalTrainers`), and the slots the saves' rival
 *   schedules actually fill;
 * - each region's championship scene runs the registrar, never a stand-in battle;
 * - every region's championship run to the end through the registrar: the 64-trainer bracket,
 *   the High Council and the final stage (champion and rivals), each id through `SliceGame.trainer`;
 * - no placeholder, TODO or stand-in note is left in the story content.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIRST_WILDS_STORY_TRAINER_DEFS } from '../../../content/regions/first-wilds/trainers';
import {
  IRON_CAPITAL_RIVAL_STORY_TRAINERS,
  IRON_CAPITAL_STORY_TRAINERS,
} from '../../../content/regions/iron-capital/trainers';
import {
  SKY_SHELF_RIVAL_STORY_TRAINERS,
  SKY_SHELF_STORY_TRAINERS,
} from '../../../content/regions/sky-shelf/trainers';
import { RIVAL_SLOTS } from '../../../content/story/rivals';
import { type RegionId, STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import { DIFFICULTIES } from '../../../src/contracts/trainer';
import type { FlagState } from '../../../src/contracts/world';
import { aiTierFor, kitTierFor } from '../../../src/engine/scaling';
import { beatsInSlot } from '../../../src/engine/story';
import { buildNpcTeam, teamOnDifficulty } from '../../../src/engine/trainers';
import { startExpedition } from '../../../src/engine/world/travel';
import { CHAMPIONSHIP_COMMAND } from '../../../src/game/campaign/championship';
import { type RegistrarEnv, talkToRegistrar } from '../../../src/game/campaign/championshipRun';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, gameDb, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { championshipMarkerRegion } from '../../../src/game/story/championship';
import { gameStoryData, REGION_STORIES } from '../../../src/game/story/data';
import { advanceStory, DEFAULT_ORDER } from '../../../src/game/story/lateSave';
import { GameStory, withRivalTrainers } from '../../../src/game/story/runtime';
import { gameStoryTriggers } from '../../../src/game/story/triggers';
import { createMemoryStorage } from '../../../src/platform/storage';
import { catalogForms } from '../regions/first-wilds/region';

const LIST_KEYS = ['then', 'else', 'win', 'lose', 'caught', 'fled'] as const;
const RIVAL_MARKER = 'rival-battle:';

/** Every command of a script, depth first (every branch of `if`, `choose` and `battle`). */
function walk(script: readonly EventCmd[], visit: (c: EventCmd) => void): void {
  for (const c of script) {
    visit(c);
    for (const k of LIST_KEYS) if (Array.isArray(c[k])) walk(c[k] as EventCmd[], visit);
    if (Array.isArray(c.branches)) for (const b of c.branches as EventCmd[][]) walk(b, visit);
  }
}

/** The trainer ids a script's `battle` commands name. */
function battleIds(script: readonly EventCmd[]): string[] {
  const out: string[] = [];
  walk(script, (c) => {
    if (c.cmd === 'battle') out.push(String(c.trainer));
  });
  return out;
}

const db = gameDb();
const has = (id: string) => db.trainers.has(id as never);
const data = gameStoryData();

describe('story battles name trainers the game holds', () => {
  it('every scene’s fixed battles (regions, hub chapters, faction arcs, endgame)', () => {
    const missing: string[] = [];
    let n = 0;
    for (const s of data.scenes)
      walk(s.script, (c) => {
        if (c.cmd !== 'battle') return;
        const id = String(c.trainer);
        if (id.startsWith(RIVAL_MARKER)) return;
        n++;
        // A championship battle names its region's registrar (checked below).
        const region = championshipMarkerRegion(c);
        if (region) {
          if (!REGION_STORIES.some((r) => r.regionId === region)) missing.push(`${s.id}: ${id}`);
          return;
        }
        if (c.kind === 'championship')
          missing.push(`${s.id}: ${id} (a championship battle not run by a registrar)`);
        if (!has(id)) missing.push(`${s.id}: ${id}`);
      });
    expect(missing).toEqual([]);
    // Every region's story has battles (sanity: the walk reaches them).
    expect(n).toBeGreaterThanOrEqual(25);
  });

  it('every story trigger, as the world runs it', () => {
    const missing: string[] = [];
    let n = 0;
    for (const t of gameStoryTriggers())
      for (const id of battleIds(t.script as EventCmd[])) {
        if (id.startsWith(RIVAL_MARKER)) continue;
        n++;
        if (!has(id)) missing.push(`${t.id}: ${id}`);
      }
    expect(missing).toEqual([]);
    expect(n).toBeGreaterThanOrEqual(25);
  });

  it('every rival beat, in every standard region and slot, resolved as the story runtime resolves it', () => {
    const missing: string[] = [];
    const beatScenes = data.scenes.filter((s) => data.rivalBeats.some((b) => b.sceneId === s.id));
    expect(beatScenes.length).toBe(data.rivalBeats.length);
    for (const s of beatScenes)
      for (const region of STANDARD_REGION_IDS)
        for (const slot of RIVAL_SLOTS) {
          const ids = battleIds(withRivalTrainers(s.script, region, slot));
          expect(ids.some((id) => id.startsWith(RIVAL_MARKER))).toBe(false);
          for (const id of ids) if (!has(id)) missing.push(`${s.id} @ ${region}/${slot}: ${id}`);
        }
    expect(missing).toEqual([]);
  });

  it('the slots a save’s rival schedule fills, for several saves', () => {
    const missing: string[] = [];
    for (const seed of [1, 7, 42, 808, 2026]) {
      const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed);
      const schedule = new GameStory(g).schedule();
      STANDARD_REGION_IDS.forEach((region, i) => {
        for (const slot of RIVAL_SLOTS)
          for (const b of beatsInSlot(schedule, i + 1, slot)) {
            const def = data.rivalBeats.find((x) => x.rivalId === b.rivalId && x.beat === b.beat);
            const scene = data.scenes.find((s) => s.id === def?.sceneId);
            if (!scene) throw new Error(`beat ${b.rivalId}/${b.beat} has no scene`);
            for (const id of battleIds(withRivalTrainers(scene.script, region, slot)))
              if (!has(id)) missing.push(`seed ${seed} ${scene.id} @ ${region}/${slot}: ${id}`);
          }
      });
    }
    expect(missing).toEqual([]);
  });

  it('each region’s championship scene runs the registrar in the game, and only there', () => {
    const triggers = gameStoryTriggers();
    for (const t of triggers)
      walk(t.script as EventCmd[], (c) => {
        if (c.cmd === 'battle') expect(championshipMarkerRegion(c), t.id).toBeNull();
      });
    for (const r of REGION_STORIES) {
      const t = triggers.find((x) => x.id === `story-${r.regionId}-championship`);
      expect(t, r.regionId).toBeDefined();
      const runs: unknown[] = [];
      walk((t?.script ?? []) as EventCmd[], (c) => {
        if (c.cmd === CHAMPIONSHIP_COMMAND) runs.push(c.region);
      });
      expect(runs).toEqual([r.regionId]);
      // The story data keeps the one championship battle, so the story engine's sims play it.
      const scene = r.scenes.find((x) => x.id === `${r.regionId}-championship`);
      expect(battleIds(scene?.script ?? [])).toContain(`${r.regionId}-championship-registrar`);
    }
  });
});

describe('the regional championships’ run-time ids', () => {
  const regions = REGION_STORIES.map((r) => r.regionId as RegionId);

  it.each(regions)(
    '%s: bracket, High Council and final stage, every battle id through the game',
    async (region) => {
      const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 31);
      // An advanced region opens only after the regions before it (the generated save plays them).
      const before = DEFAULT_ORDER.indexOf(region);
      if (before > 0 && !(STANDARD_REGION_IDS as readonly string[]).includes(region))
        advanceStory(g, { count: before });
      else g.chooseStarter(STARTER_FORMS[0] as never);
      g.world.set(startExpedition(g.world.get(), region));
      const f = g.flags.get() as Record<string, boolean | number>;
      for (const id of regionPack(region)?.def.hallIds ?? []) f[hallWonFlag(id)] = true;
      g.flags.set(f as FlagState);
      const fought: string[] = [];
      const completed: string[] = [];
      const env: RegistrarEnv = {
        game: g,
        say: async () => undefined,
        choose: async () => 0,
        battle: async (id) => {
          g.trainer(id); // throws `unknown trainer` as the game would
          fought.push(id);
          return 'won';
        },
        save: () => undefined,
        complete: (r) => completed.push(r),
      };
      const end = await talkToRegistrar(env, region);
      expect(end).toBe('complete');
      expect(completed).toEqual([region]);
      // Bracket rounds, the High Council and at least the champion.
      expect(fought.length).toBeGreaterThanOrEqual(7);
    },
  );
});

describe('the trainers created for story scenes (track GAP-STORYIDS)', () => {
  const created = [
    ...SKY_SHELF_STORY_TRAINERS,
    ...IRON_CAPITAL_STORY_TRAINERS,
    ...FIRST_WILDS_STORY_TRAINER_DEFS,
  ];
  const rivals = [...SKY_SHELF_RIVAL_STORY_TRAINERS, ...IRON_CAPITAL_RIVAL_STORY_TRAINERS];

  it('are in the game’s trainer db, in their own region', () => {
    for (const t of [...created, ...rivals]) {
      expect(db.trainers.get(t.id), t.id).toBe(t);
      expect(
        regionPack(t.regionId)?.trainers.some((x) => x.id === t.id),
        t.id,
      ).toBe(true);
    }
  });

  it('field only their region’s catalog forms, at the role’s AI and kit tier, at k 5–7 on every difficulty', () => {
    const outside: string[] = [];
    for (const t of created) {
      // The region's catalog as the catalog plan builds it (the region tests' source).
      const forms = catalogForms(t.regionId as RegionId);
      expect(forms.size, t.id).toBeGreaterThan(0);
      for (const k of [5, 6, 7])
        for (const difficulty of DIFFICULTIES) {
          const team = buildNpcTeam(t, { k, difficulty, saveSeed: 11 }, { db });
          expect(team.kindrels.length, t.id).toBe(teamOnDifficulty(t, difficulty).length);
          for (const kin of team.kindrels) if (!forms.has(kin.formId)) outside.push(`${t.id}: ${kin.formId}`);
          expect(team.aiTier, t.id).toBe(aiTierFor(t.role, k, difficulty));
          expect(team.kitTier, t.id).toBe(kitTierFor(t.role, k, difficulty));
        }
    }
    expect(outside).toEqual([]);
  });

  it('rivals are built as rival trainers, so their careers field their rosters', () => {
    for (const t of rivals) {
      expect(t.role, t.id).toBe('rival');
      expect(t.rivalId, t.id).toBeDefined();
    }
  });
});

describe('no placeholders left in the story content', () => {
  const roots = [
    'content/story',
    ...readdirSync('content/regions').map((r) => join('content/regions', r, 'story')),
  ];
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : [p];
    });

  it('has no "placeholder", "TODO" or "stand-in" note', () => {
    const hits: string[] = [];
    for (const root of roots)
      for (const p of files(root)) {
        readFileSync(p, 'utf8')
          .split('\n')
          .forEach((line, i) => {
            if (/placeholder|\bTODO\b|stand-in|stands in for/i.test(line)) hits.push(`${p}:${i + 1}`);
          });
      }
    expect(hits).toEqual([]);
  });
});
