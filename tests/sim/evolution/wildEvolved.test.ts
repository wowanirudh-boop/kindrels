/**
 * Evolved forms in the wild, rarer (design document §12 v0.21; track EVO). The regions author
 * first-stage tables; `withEvolvedSlots` adds a rare stage-2 layer and a sparse stage-3 one,
 * which the region packs (the game's wild tables) carry. Checked here: the rule itself on a
 * small fixture, and the real packs: every region has catchable evolved forms, each rare, in a
 * habitat whose climate its brief names, in the region's catalog, inside the region's levels,
 * and holding at most a tenth of the habitat's weight; the region validators still pass; and
 * an evolved form really is met, but less often than first-stage forms.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import type { FormDef } from '../../../src/contracts/form';
import type { FormId, HabitatId, RegionId } from '../../../src/contracts/ids';
import type { HabitatDef, HabitatSlot } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import {
  EVOLVED_SPAWN_RULES,
  evolvedSlots,
  rollSlot,
  withEvolvedSlots,
} from '../../../src/engine/world/encounters';
import { checkDiversity, checkHabitatForms } from '../../../src/engine/world/validate';
import {
  evolvedCatalog,
  formClimates,
  formUnderground,
  regionPacks,
} from '../../../src/game/campaign/regions';
import { worldData } from '../../../src/game/ui/screens/map/regions';
import { WILD_EVOLVED_FORMS } from '../../../tools/family-data/wildEvolved';

const stageOf = (id: FormId) => CONTENT.forms.get(id)?.stage ?? 0;
const packs = [...regionPacks().values()];

describe('the evolved-spawn rule', () => {
  const form = (id: string, stage: 1 | 2 | 3, to: string[] = [], cond: string | null = null): FormDef =>
    ({
      id,
      stage,
      evolutions: to.map((t) => ({
        to: t,
        ep: 100,
        conditions: cond && t === to[1] ? [{ kind: 'habitat', climate: cond }] : [],
      })),
    }) as unknown as FormDef;
  const forms = new Map<FormId, FormDef>(
    [
      form('a1', 1, ['a2', 'a2b'], 'cold'),
      form('a2', 2, ['a3']),
      form('a2b', 2),
      form('a3', 3),
      form('b1', 1, ['b2']),
      form('b2', 2),
    ].map((f) => [f.id, f]),
  );
  const slot = (formId: string, weight: number, lo: number, hi: number): HabitatSlot => ({
    formId: formId as FormId,
    weight,
    relLevel: [lo, hi] as never,
    rarity: 'common',
  });
  const hab = (id: string, climate: HabitatDef['climate'], slots: HabitatSlot[]): HabitatDef => ({
    id: id as HabitatId,
    regionId: 'tidewater' as RegionId,
    climate,
    biome: 'test',
    underground: false,
    method: 'walk',
    slots,
  });
  const all = new Set<FormId>(forms.keys());
  const everywhere = () => ['cold', 'plains'] as const;

  it('adds a rare stage-2 form at and above its parent’s levels, picking the branch that fits', () => {
    const h = hab('h', 'cold', [slot('a1', 50, 400, 500), slot('b1', 50, 400, 500)]);
    const out = evolvedSlots({ habitats: [h], forms, catalog: all, formClimates: everywhere }).get(h.id);
    expect(out?.map((s) => s.formId)).toContain('a2b');
    const a2b = out?.find((s) => s.formId === 'a2b');
    expect(a2b).toMatchObject({ weight: 4, rarity: 'rare', relLevel: [450, 500] });
  });

  it('adds a stage-3 form, very rare, only where the habitat starts late', () => {
    const early = hab('e', 'plains', [slot('a1', 50, 150, 250), slot('b1', 50, 150, 250)]);
    const late = hab('l', 'plains', [slot('a1', 50, 400, 450), slot('b1', 50, 400, 450)]);
    const out = evolvedSlots({ habitats: [early, late], forms, catalog: all, formClimates: everywhere });
    expect(out.get(early.id)?.some((s) => stageOf2(s, forms) === 3)).toBe(false);
    const s3 = out.get(late.id)?.find((s) => stageOf2(s, forms) === 3);
    expect(s3).toMatchObject({ formId: 'a3', weight: 1, rarity: 'very-rare' });
  });

  it('leaves the earliest tables, small tables, other climates and out-of-catalog forms alone', () => {
    const first = hab('f', 'plains', [slot('a1', 50, 40, 120), slot('b1', 50, 40, 120)]);
    const tiny = hab('t', 'plains', [slot('a1', 5, 300, 400)]);
    const plainsOnly = () => ['plains'] as const;
    const cold = hab('c', 'cold', [slot('a1', 50, 300, 400)]);
    const run = (h: HabitatDef, catalog = all, fc: () => readonly ('cold' | 'plains')[] = everywhere) =>
      evolvedSlots({ habitats: [h], forms, catalog, formClimates: fc }).get(h.id);
    expect(run(first)).toBeUndefined();
    expect(run(tiny)).toBeUndefined();
    expect(run(cold, all, plainsOnly)).toBeUndefined();
    expect(run(cold, new Set<FormId>(['a1' as FormId]))).toBeUndefined();
  });

  it('keeps the authored slots first and unchanged', () => {
    const h = hab('h', 'cold', [slot('a1', 50, 400, 500)]);
    const [out] = withEvolvedSlots({ habitats: [h], forms, catalog: all, formClimates: everywhere });
    expect(out?.slots[0]).toBe(h.slots[0]);
    expect(out?.slots.length).toBeGreaterThan(1);
  });
});

function stageOf2(s: HabitatSlot, forms: ReadonlyMap<FormId, FormDef>): number {
  return forms.get(s.formId)?.stage ?? 0;
}

describe('the game’s wild tables', () => {
  it('give every region rare stage-2 forms, and most regions a few stage-3 forms', () => {
    let withStage3 = 0;
    for (const p of packs) {
      const slots = p.habitats.flatMap((h) => h.slots).filter((s) => s.chancePerMille === undefined);
      expect(slots.filter((s) => stageOf(s.formId) === 2).length, p.id).toBeGreaterThanOrEqual(10);
      const s3 = slots.filter((s) => stageOf(s.formId) === 3).length;
      if (s3 > 0) withStage3++;
      // Sparse: stage 3 at most one per habitat.
      for (const h of p.habitats)
        expect(h.slots.filter((s) => stageOf(s.formId) === 3).length, h.id).toBeLessThanOrEqual(1);
    }
    expect(withStage3).toBeGreaterThanOrEqual(6);
  });

  it('keep each evolved slot rare, fitting, in the catalog and inside the region’s levels', () => {
    const issues: string[] = [];
    for (const p of packs) {
      if (!p.catalog) continue;
      const catalog = evolvedCatalog(p.catalog);
      const authoredTop = Math.max(
        ...p.habitats.flatMap((h) =>
          h.slots.filter((s) => stageOf(s.formId) === 1).map((s) => s.relLevel[1]),
        ),
      );
      for (const h of p.habitats) {
        const authored = h.slots.filter((s) => s.chancePerMille === undefined && stageOf(s.formId) === 1);
        const evolved = h.slots.filter((s) => s.chancePerMille === undefined && stageOf(s.formId) > 1);
        const total = authored.reduce((n, s) => n + s.weight, 0);
        const extra = evolved.reduce((n, s) => n + s.weight, 0);
        if (extra > Math.floor(total * EVOLVED_SPAWN_RULES.weightShare))
          issues.push(`${h.id}: evolved weight ${extra} of ${total}`);
        for (const s of evolved) {
          const where = `${p.id}/${h.id}/${s.formId}`;
          if (s.rarity !== (stageOf(s.formId) === 2 ? 'rare' : 'very-rare'))
            issues.push(`${where}: ${s.rarity}`);
          if (!catalog.has(s.formId)) issues.push(`${where}: not in the catalog`);
          if (!(formClimates().get(s.formId) ?? []).includes(h.climate)) issues.push(`${where}: climate`);
          if (h.underground && !formUnderground().has(s.formId)) issues.push(`${where}: not underground`);
          if (CONTENT.forms.get(s.formId)?.legendary) issues.push(`${where}: legendary`);
          if (s.relLevel[0] > s.relLevel[1] || s.relLevel[1] > authoredTop) issues.push(`${where}: levels`);
          if (Math.min(...authored.map((a) => a.weight)) < s.weight && s.rarity !== 'rare')
            issues.push(`${where}: heavier than an authored slot`);
          if (h.slots.filter((x) => x.formId === s.formId).length !== 1) issues.push(`${where}: repeated`);
        }
      }
    }
    expect(issues).toEqual([]);
  });

  it('pass the region form and diversity validators with the evolved layer', () => {
    const facts = new Map([...CONTENT.forms].map(([id, f]) => [id, { types: f.types }]));
    for (const p of packs) {
      if (!p.catalog) continue;
      const catalog = evolvedCatalog(p.catalog);
      // The evolved slots only: the authored tables are their region tracks' to validate.
      const forms = checkHabitatForms(
        p.id,
        p.habitats.map((h) => ({
          ...h,
          slots: h.slots.filter((s) => s.chancePerMille === undefined && stageOf(s.formId) > 1),
        })),
        { regionId: p.id, exclusive: [...catalog], shared: [] },
        facts,
        (id) => formClimates().get(id),
      );
      expect(forms, p.id).toEqual([]);
      const before = checkDiversity({
        regionId: p.id,
        habitats: p.habitats.map((h) => ({ ...h, slots: h.slots.filter((s) => stageOf(s.formId) === 1) })),
        forms: facts,
        earlyHabitats: new Set(),
      }).filter((i) => i.code === 'type-over-share');
      const after = checkDiversity({
        regionId: p.id,
        habitats: p.habitats,
        forms: facts,
        earlyHabitats: new Set(),
      }).filter((i) => i.code === 'type-over-share');
      // The evolved layer adds no type-share problem the authored tables did not have.
      expect(after.length, p.id).toBeLessThanOrEqual(before.length);
    }
  });

  it('meet evolved forms in rolls, far less often than first-stage forms', () => {
    const rng = createRng(42);
    let first = 0;
    let evolved = 0;
    for (const p of packs)
      for (const h of p.habitats)
        for (let i = 0; i < 200; i++) {
          const s = rollSlot(h.slots, 'day', 'clear', rng);
          if (!s) continue;
          if (stageOf(s.formId) === 1) first++;
          else evolved++;
        }
    expect(evolved).toBeGreaterThan(0);
    expect(evolved / (first + evolved)).toBeLessThan(0.1);
  });

  it('list every evolved form they spawn as caught wild, and no other (integrator ruling 3)', () => {
    const spawned = new Set<string>();
    for (const p of packs)
      for (const h of p.habitats)
        for (const s of h.slots)
          if (s.chancePerMille === undefined && stageOf(s.formId) > 1) spawned.add(s.formId);
    expect([...WILD_EVOLVED_FORMS].sort()).toEqual([...spawned].sort());
    const wrong: string[] = [];
    for (const f of CONTENT.forms.values()) {
      if (f.stage === 1 || f.legendary) continue;
      const want = spawned.has(f.id) ? ['evolution', 'wild'] : ['evolution'];
      if (JSON.stringify(f.obtain) !== JSON.stringify(want)) wrong.push(`${f.id}: ${f.obtain.join(', ')}`);
    }
    expect(wrong).toEqual([]);
  });

  it('reach the Catalog and Map screens’ world data', () => {
    const shown = new Set(
      [...worldData().habitats.values()].flatMap((h) => h.slots.map((s) => s.formId as string)),
    );
    expect([...WILD_EVOLVED_FORMS].filter((id) => !shown.has(id))).toEqual([]);
  });
});
