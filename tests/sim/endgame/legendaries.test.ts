/**
 * The 40 legendaries and their rare expeditions (design document §4 v0.56, §23 v0.45; story
 * bible §1 rule 6; track LEGENDS):
 * - every catalog plan legendary slot has its site, linked to its legendary form, its site area
 *   and, for the four story-linked legendaries, the story flag of their story battle;
 * - every site area is in the legendary's home region and reachable from the region gate with
 *   the region's own items; the approach habitats are the area's own, never a dig spot;
 * - every story legendary's battle plays in the story-order walks, and its flag is set only by
 *   winning that battle;
 * - the content holds no placeholder.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXPEDITIONS } from '../../../content/endgame/expeditions';
import {
  APEX_REL_LEVEL,
  LEGENDARIES_PER_REGION,
  LEGENDARY_SITES,
  STORY_LEGENDARY_FLAGS,
  STORY_LEGENDARY_TRAINERS,
} from '../../../content/endgame/legendaries';
import { STORY_LEGENDARY_FAMILIES } from '../../../content/endgame/storyLegendaries';
import { bandFor } from '../../../src/contracts/bands';
import type { AreaId, ItemId, RegionId } from '../../../src/contracts/ids';
import { REGION_IDS, STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import { evolve } from '../../../src/engine/progression/evolution';
import { createRng } from '../../../src/engine/rng';
import { habitatAt, rollEncounter, slotOdds, stepRolls } from '../../../src/engine/world/encounters';
import { checkReachability } from '../../../src/engine/world/validate';
import { allHabitats, regionPack } from '../../../src/game/campaign/regions';
import {
  createLateSave,
  expeditionsState,
  GLOBAL_COMPLETE_FLAG,
  openExpeditionSites,
  setFlagInPlace,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, SLICE_SAVE_SLOT, SliceGame } from '../../../src/game/slice/game';
import { gameStoryData } from '../../../src/game/story/data';
import { advanceStory } from '../../../src/game/story/lateSave';
import { createMemoryStorage } from '../../../src/platform/storage';
import { permutations } from '../../fixtures/story/fixtureStory';
import { play, wildRequest } from '../slice/helpers';
import { allAreas } from '../world/allAreas';

interface PlanFamily {
  slot: string;
  shape: string;
  home: string;
  family: string;
  forms: { slot: string }[];
}
const PLAN = JSON.parse(readFileSync('content/catalog/plan.json', 'utf8')) as {
  legendaryCount: number;
  families: PlanFamily[];
};
const PLAN_LEGENDARIES = PLAN.families.filter((f) => f.shape === 'legendary');

const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), 808);
const db = g.db;

describe('the 40 legendary sites', () => {
  it('has one site per catalog plan legendary slot, 5 per region', () => {
    expect(PLAN.legendaryCount).toBe(40);
    expect(PLAN_LEGENDARIES).toHaveLength(40);
    expect(LEGENDARY_SITES).toHaveLength(40);
    expect(LEGENDARY_SITES.map((s) => s.slot).sort()).toEqual(PLAN_LEGENDARIES.map((f) => f.slot).sort());
    const perRegion = new Map<string, number>();
    for (const s of LEGENDARY_SITES) perRegion.set(s.regionId, (perRegion.get(s.regionId) ?? 0) + 1);
    expect([...perRegion.values()]).toEqual(Array(8).fill(LEGENDARIES_PER_REGION));
  });

  it('links every site to its slot’s legendary form, at home in the site’s region', () => {
    const seen = new Set<string>();
    for (const s of LEGENDARY_SITES) {
      const plan = PLAN_LEGENDARIES.find((f) => f.slot === s.slot);
      expect(s.formId, s.slot).toBe(plan?.family);
      expect(plan?.home, s.slot).toBe(s.regionId);
      const form = db.forms.get(s.formId as never);
      expect(form, s.slot).toBeDefined();
      expect(form?.legendary, s.slot).toBe(true);
      expect(form?.final, s.slot).toBe(true);
      expect(form?.stage, s.slot).toBe(3);
      expect(form?.obtain, s.slot).toEqual(['legendary', 'evolution']);
      expect(db.families.get(form?.familyId as never)?.homeRegion, s.slot).toBe(s.regionId);
      expect(seen.has(s.formId as string), s.slot).toBe(false);
      seen.add(s.formId as string);
    }
    const legendaryForms = [...db.forms.values()]
      .filter((f) => f.legendary && f.final)
      .map((f) => f.id as string);
    expect(legendaryForms.sort()).toEqual([...seen].sort());
  });

  it('links the four story legendaries to their story flags; the rest have none', () => {
    const story = LEGENDARY_SITES.filter((s) => s.storyFlag !== null);
    expect(story.map((s) => s.formId).sort()).toEqual(Object.values(STORY_LEGENDARY_FAMILIES).sort());
    expect(story.map((s) => s.storyFlag).sort()).toEqual(Object.values(STORY_LEGENDARY_FLAGS).sort());
    for (const s of story) expect(s.requires, s.slot).toContainEqual({ kind: 'flag', flag: s.storyFlag });
  });

  it('opens every site after the global championship, and an apex after its region’s other four', () => {
    for (const s of LEGENDARY_SITES) {
      expect(s.requires[0], s.slot).toEqual({ kind: 'globalChampionship' });
      const apex = s.slot.endsWith(`-${String(LEGENDARIES_PER_REGION).padStart(2, '0')}`);
      expect(s.relLevel === APEX_REL_LEVEL, s.slot).toBe(apex);
      const captured = s.requires.find((c) => c.kind === 'capturedInRegion');
      if (apex)
        expect(captured, s.slot).toEqual({ kind: 'capturedInRegion', regionId: s.regionId, count: 4 });
      else expect(captured, s.slot).toBeUndefined();
    }
  });
});

describe('the site areas', () => {
  const areas = allAreas();

  it('puts every site in an area of the legendary’s home region', () => {
    for (const s of LEGENDARY_SITES) {
      const a = areas.get(s.siteArea as AreaId);
      expect(a, `${s.slot} ${s.siteArea}`).toBeDefined();
      expect(a?.meta.regionId, s.slot).toBe(s.regionId);
    }
  });

  it('reaches every site area from the region gate with the region’s own items', () => {
    const regions = [...new Set(LEGENDARY_SITES.map((s) => s.regionId))];
    for (const r of regions) {
      const def = regionPack(r)?.def;
      if (!def) throw new Error(`no region pack ${r}`);
      const reach = checkReachability(def, areas);
      expect(reach.issues, r).toEqual([]);
      for (const s of LEGENDARY_SITES.filter((x) => x.regionId === r))
        expect(reach.reached.has(s.siteArea as AreaId), `${s.slot} ${s.siteArea}`).toBe(true);
    }
  });

  it('meets the site area’s own wildlife on the approach, never a legendary or a dig spot', () => {
    const habitats = new Map(allHabitats(db.forms).map((h) => [h.id as string, h]));
    expect(EXPEDITIONS.map((e) => e.slot)).toEqual(LEGENDARY_SITES.map((s) => s.slot));
    for (const s of LEGENDARY_SITES) {
      const e = EXPEDITIONS.find((x) => x.slot === s.slot);
      const areaHabitats = new Set(
        (areas.get(s.siteArea as AreaId)?.habitats ?? []).map((z) => z.habitatId as string),
      );
      expect(e?.approachHabitats.length, s.slot).toBeGreaterThan(0);
      for (const h of e?.approachHabitats ?? []) {
        expect(areaHabitats.has(h), `${s.slot} ${h}`).toBe(true);
        const def = habitats.get(h);
        expect(def, `${s.slot} ${h}`).toBeDefined();
        expect(def?.method, `${s.slot} ${h}`).not.toBe('dig');
        expect(
          def?.slots.filter((x) => db.forms.get(x.formId)?.legendary !== true).length,
          `${s.slot} ${h}`,
        ).toBeGreaterThan(0);
      }
    }
  });
});

describe('legendary capture rules', () => {
  it('places each young legendary once, with one family per pool and no final-stage spawns', () => {
    const placed: string[] = [];
    const areas = allAreas();
    for (const region of REGION_IDS) {
      const pack = regionPack(region);
      if (!pack) throw new Error(`missing region pack ${region}`);
      const { reached } = checkReachability(pack.def, areas);
      const families = new Set<string>();
      for (const h of pack.habitats) {
        const pool = new Set<string>();
        for (const slot of h.slots) {
          const form = db.forms.get(slot.formId);
          const at = `${h.id} ${slot.formId}`;
          if (!form?.legendary) {
            expect(slot.chancePerMille, at).toBeUndefined();
            continue;
          }
          expect(form.final, at).toBe(false);
          expect(form.obtain, at).toEqual(form.stage === 1 ? ['wild'] : ['evolution', 'wild']);
          expect(db.families.get(form.familyId)?.homeRegion, at).toBe(region);
          const odds = slotOdds(h.slots, 'day', 'clear').find((entry) => entry.slot === slot);
          expect(odds?.p, at).toBe(form.stage === 1 ? 0.005 : 0.001);
          placed.push(form.id);
          pool.add(form.familyId);
          families.add(form.familyId);
        }
        expect(pool.size, h.id).toBeLessThanOrEqual(1);
        if (pool.size > 0)
          expect(
            [...reached].some(([areaId, tiles]) => {
              const area = areas.get(areaId);
              return (
                area &&
                [...tiles].some((tile) => {
                  const x = tile % area.width;
                  const y = Math.floor(tile / area.width);
                  return habitatAt(area, x, y) === h.id && stepRolls(area, x, y, h.method);
                })
              );
            }),
            `${h.id} has a reachable encounter tile`,
          ).toBe(true);
      }
      expect(families.size, region).toBe(5);
    }
    const young = [...db.forms.values()].filter((f) => f.legendary && !f.final).map((f) => f.id);
    expect(young).toHaveLength(80);
    expect(placed.sort()).toEqual(young.sort());
  });

  it('catches and evolves a young legendary, then reloads without consuming its expedition', async () => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const game = createLateSave(system, 812);
    game.setParty(game.party().slice(0, 1));
    const summit = 'summit-orb' as ItemId;
    game.setItems({ ...game.items(), [summit]: 20 });
    const area = allAreas().get('glasswater-flats' as AreaId);
    const habitats = new Map(allHabitats().map((h) => [h.id, h]));
    const habitat = [...habitats.values()].find((h) => h.id === 'glasswater-saltgrass');
    if (!area || !habitat) throw new Error('missing Glasswater encounter pool');
    const zone = area.habitats.find((h) => h.habitatId === habitat.id);
    if (!zone) throw new Error('missing Glasswater encounter zone');
    const [left, top, width, height] = zone.rect;
    const tiles = Array.from({ length: width * height }, (_, i) => ({
      x: left + (i % width),
      y: top + Math.floor(i / width),
    }));
    const grass = tiles.find(
      ({ x, y }) => habitatAt(area, x, y) === habitat.id && stepRolls(area, x, y, 'walk'),
    );
    if (!grass) throw new Error('missing Glasswater encounter tile');
    const enc = rollEncounter(
      { area, ...grass, habitats, band: bandFor(0), period: 'day', day: 0, seed: 812 },
      { ...createRng(812), chance: () => true, int: (lo) => lo },
    );
    if (!enc) throw new Error('no wild encounter');
    expect(game.db.forms.get(enc.formId)).toMatchObject({ familyId: 'bolidray', stage: 1 });
    const b = game.prepare(wildRequest(enc));
    const result = play(b, () => ({
      actions: [{ kind: 'capture', orbId: summit, target: { side: 1, slot: 0 }, slot: 0 }],
    }));
    const caught = game.afterBattle(b, result).caught?.kindrel;
    if (!caught) throw new Error('the Summit Orb did not hold');
    expect(caught.capture).toMatchObject({ method: 'beam', formId: enc.formId, regionId: 'tidewater' });

    let kindrel = caught;
    for (const stage of [2, 3]) {
      const edge = game.db.forms.get(kindrel.formId)?.evolutions[0];
      if (!edge) throw new Error(`missing evolution to stage ${stage}`);
      game.gainExplorationEp(edge.ep);
      expect(game.evolvableNow()).toContain(caught.uid);
      const before = game.party().find((k) => k.uid === caught.uid);
      if (!before) throw new Error('the wild catch is absent from the party');
      kindrel = evolve(before, edge.to, game.db, game.evoContext(), {
        regionId: enc.regionId,
        gameDay: game.world.get().gameDay,
      }).kindrel;
      game.setParty(game.party().map((k) => (k.uid === caught.uid ? kindrel : k)));
      expect(game.db.forms.get(kindrel.formId)?.stage).toBe(stage);
    }
    await game.saveTo();
    const loaded = await SliceGame.load(system, SLICE_SAVE_SLOT);
    if (!loaded) throw new Error('the save did not load');
    expect(loaded.party().find((k) => k.uid === caught.uid)).toMatchObject({
      formId: 'bolidray',
      capture: { formId: enc.formId },
    });
    expect(expeditionsState(loaded).sites['tw-leg-02']).toBeUndefined();
    setFlagInPlace(loaded, GLOBAL_COMPLETE_FLAG, true);
    expect(openExpeditionSites(loaded).some((site) => site.slot === 'tw-leg-02')).toBe(true);
  });

  it('fields legendaries only in the story legendaries’ own battles, one Kindrel each', () => {
    const storyTrainers = new Set<string>(Object.values(STORY_LEGENDARY_TRAINERS));
    for (const t of db.trainers.values()) {
      const legendary = t.team.members.filter((m) => {
        const fam = m.familyId ? db.families.get(m.familyId) : undefined;
        return fam ? db.forms.get(fam.root)?.legendary === true : false;
      });
      if (storyTrainers.has(t.id)) {
        expect(t.team.members, t.id).toHaveLength(1);
        expect(legendary, t.id).toHaveLength(1);
        expect(t.role, t.id).toBe('story');
      } else expect(legendary, t.id).toEqual([]);
    }
    for (const [k, id] of Object.entries(STORY_LEGENDARY_TRAINERS)) {
      const t = db.trainers.get(id as never);
      expect(t, id).toBeDefined();
      expect(t?.team.members[0]?.familyId, id).toBe(
        STORY_LEGENDARY_FAMILIES[k as keyof typeof STORY_LEGENDARY_FAMILIES],
      );
      expect(g.npcLead(id), id).toBe(STORY_LEGENDARY_FAMILIES[k as keyof typeof STORY_LEGENDARY_FAMILIES]);
    }
  });

  it('rewards every first capture with items the game holds, never money', () => {
    for (const e of EXPEDITIONS) {
      expect(e.reward.length, e.slot).toBeGreaterThan(0);
      for (const r of e.reward) {
        expect(db.items.get(r.itemId), `${e.slot} ${r.itemId}`).toBeDefined();
        expect(r.count, e.slot).toBeGreaterThan(0);
      }
    }
  });
});

/** Every `battle` command of a script, with the flags its win branch sets. */
function battles(cmds: readonly EventCmd[]): { trainer: string; sets: string[] }[] {
  const out: { trainer: string; sets: string[] }[] = [];
  const walk = (list: readonly EventCmd[]) => {
    for (const c of list) {
      if (c.cmd === 'battle') {
        const win = (c.win as EventCmd[] | undefined) ?? [];
        out.push({
          trainer: String(c.trainer),
          sets: win.filter((x) => x.cmd === 'setFlag').map((x) => String(x.flag)),
        });
      }
      for (const v of Object.values(c))
        if (Array.isArray(v)) {
          if (Array.isArray(v[0])) for (const b of v as EventCmd[][]) walk(b);
          else if (v[0] && typeof v[0] === 'object') walk(v as EventCmd[]);
        }
    }
  };
  walk(cmds);
  return out;
}

/** Every `setFlag` of a script, anywhere in it. */
function flagsSet(cmds: readonly EventCmd[]): string[] {
  return (
    JSON.stringify(cmds)
      .match(/"cmd":"setFlag","flag":"[^"]+"/g)
      ?.map((x) => x.split('"')[7] as string) ?? []
  );
}

describe('the story legendaries’ battles', () => {
  const data = gameStoryData();
  const story = LEGENDARY_SITES.filter((s) => s.storyFlag !== null);

  it('are boss battles in their region’s scenes, and only their win sets the site’s flag', () => {
    for (const s of story) {
      const key = (Object.keys(STORY_LEGENDARY_FLAGS) as (keyof typeof STORY_LEGENDARY_FLAGS)[]).find(
        (k) => STORY_LEGENDARY_FLAGS[k] === s.storyFlag,
      );
      if (!key) throw new Error(`${s.slot}: unknown story flag`);
      const trainer = STORY_LEGENDARY_TRAINERS[key];
      const scenes = data.scenes.filter((sc) => battles(sc.script).some((b) => b.trainer === trainer));
      expect(
        scenes.map((sc) => sc.regionId),
        s.slot,
      ).toEqual([s.regionId]);
      const b = battles(scenes[0]?.script ?? []).find((x) => x.trainer === trainer);
      expect(b?.sets, s.slot).toContain(s.storyFlag);
      // No other scene sets the flag.
      const setters = data.scenes.filter((sc) => flagsSet(sc.script).includes(s.storyFlag as string));
      expect(
        setters.map((sc) => sc.id),
        s.slot,
      ).toEqual(scenes.map((sc) => sc.id));
    }
  });

  it('play in the story-order walks: every legendary battle is won on the way to the endgame', () => {
    const orders = permutations([...STANDARD_REGION_IDS]).filter((_, i) => i % 12 === 0);
    expect(orders.length).toBe(10);
    const sceneOf = (flag: string) =>
      data.scenes.find((sc) => battles(sc.script).some((b) => b.sets.includes(flag)))?.id as string;
    for (const [i, order] of orders.entries()) {
      const walk = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 900 + i);
      const report = advanceStory(walk, { count: 8, standardOrder: order as RegionId[] });
      const label = order.join(' ');
      const flags = walk.flags.get() as Record<string, unknown>;
      for (const s of story) {
        expect(report.scenesPlayed, `${label} ${s.slot}`).toContain(sceneOf(s.storyFlag as string));
        expect(flags[s.storyFlag as string], `${label} ${s.slot}`).toBe(true);
      }
      // Once the endgame opens, all four story sites are open (no apex among them).
      const flagsAfter = { ...flags, [GLOBAL_COMPLETE_FLAG]: true };
      walk.flags.set(flagsAfter as never);
      const open = openExpeditionSites(walk).map((x) => x.slot);
      for (const s of story) expect(open, `${label} ${s.slot}`).toContain(s.slot);
    }
  });
});

describe('no placeholders', () => {
  it('leaves no null link, no stub and no placeholder text in the legendary content', () => {
    for (const s of LEGENDARY_SITES) {
      expect(s.formId, s.slot).not.toBeNull();
      expect(s.siteArea, s.slot).not.toBeNull();
    }
    for (const path of [
      'content/endgame/legendaries.ts',
      'content/endgame/expeditions.ts',
      'content/endgame/storyLegendaries.ts',
      'src/game/endgame/expeditions.ts',
    ]) {
      const text = readFileSync(path, 'utf8');
      expect(text, path).not.toMatch(/placeholder|stand-in|\bstubs?\b|\bTODO\b|\bTBD\b|\bFIXME\b|lorem/i);
    }
    for (const e of EXPEDITIONS) {
      expect(e.title.trim().length, e.slot).toBeGreaterThan(0);
      expect(e.lead.trim().length, e.slot).toBeGreaterThan(20);
    }
  });
});
