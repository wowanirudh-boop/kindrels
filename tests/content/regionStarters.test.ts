/**
 * Regional starters (owner direction v0.89; track STARTERS-DATA). Every region's friendly
 * first town offers ten starters from `content/regions/<r>/starters.ts`. The rules:
 *
 * - ten distinct, existing species at level 5, each the first stage of an evolving,
 *   non-legendary family with a brief and baked art for every form;
 * - each lives in that region's habitats (or catalog), and none is a common catch on the first
 *   leg (under `MIN_SHARE` of every first-leg habitat by day, the early-counter share);
 * - ten different primary types. The first three still form a cyclic counter triangle in the order listed (owner
 *   clarification, 2026-12-08): each starter's primary type is its slot, and each hits the next
 *   (the third hits the first) at 2× or more with a damaging move of its primary type known by
 *   level 7, against the next one's actual types;
 * - every region uses a different triangle (set of primary types);
 * - at least one hits the first hall's main type super-effectively with a same-type damaging
 *   move known at level 5 or learned by level 7;
 * - none is walled by that type: each has a damaging move known by level 7 that hits it at 1×
 *   or better;
 * - no species is offered in two regions, and none is a global starter (Brimbub, Dripseed,
 *   Puffwick).
 */
import { describe, expect, it } from 'vitest';
import { BRIEF_LOADERS, CONTENT } from '../../content';
import type { FormDef } from '../../src/contracts/form';
import { type FormId, REGION_IDS, type TypeId } from '../../src/contracts/ids';
import { effectiveness } from '../../src/engine/battle/types/effectiveness';
import { FORM_ART_MANIFEST_TEXT } from '../../src/game/art/bake/manifest.generated';
import { regionPacks } from '../../src/game/campaign/regions';
import { STARTER_FORMS } from '../../src/game/slice/game';
import { damagingMoves, MIN_SHARE, regionalEarlyCounterReports } from './earlyCounters';
import { REGION_STARTERS } from './regionStarterData';

/** The level by which a starter's key move must be learned. */
const KEY_MOVE_LEVEL = 7;
const STARTER_LEVEL = 5;

const reports = new Map(regionalEarlyCounterReports().map((r) => [r.regionId as string, r]));
const bakedForms = new Set(
  FORM_ART_MANIFEST_TEXT.split('\n')
    .slice(2)
    .map((line) => line.split(',')[0]),
);

const formOf = (id: string): FormDef | undefined => CONTENT.forms.get(id as FormId);

/** Damaging moves known by `KEY_MOVE_LEVEL`, of the form's own types if `ownType`. */
const keyMoves = (f: FormDef, ownType: boolean) =>
  damagingMoves(f, KEY_MOVE_LEVEL).filter((m) => !ownType || f.types.includes(m.type));

/** Whether `a` hits `b` at 2× or better with a damaging move of `a`'s primary type known by level 7. */
const beats = (a: FormDef, b: FormDef): boolean =>
  keyMoves(a, true).some(
    (m) => m.type === a.types[0] && effectiveness(CONTENT.typeChart, m.type, b.types) >= 2,
  );

const best = (f: FormDef, ownType: boolean, against: readonly TypeId[]): number =>
  Math.max(0, ...keyMoves(f, ownType).map((m) => effectiveness(CONTENT.typeChart, m.type, against)));

describe('regional starters', () => {
  it('every region has a starters file naming itself', () => {
    expect([...REGION_STARTERS.keys()].sort()).toEqual([...REGION_IDS].sort());
    for (const [folder, s] of REGION_STARTERS) expect(s.regionId, folder).toBe(folder);
  });

  it('no species is offered in two regions, and none is a global starter', () => {
    const all = [...REGION_STARTERS.values()].flatMap((s) => s.choices);
    expect(new Set(all).size).toBe(all.length);
    for (const id of all) expect(STARTER_FORMS, id).not.toContain(id);
  });

  it('every region uses a different triangle', () => {
    const triangles = [...REGION_STARTERS.values()].map((s) =>
      s.choices
        .slice(0, 3)
        .map((id) => formOf(id)?.types[0] ?? id)
        .sort()
        .join('/'),
    );
    expect(new Set(triangles).size, triangles.join(', ')).toBe(triangles.length);
  });

  for (const regionId of REGION_IDS) {
    const s = REGION_STARTERS.get(regionId);
    const report = reports.get(regionId);
    describe(regionId, () => {
      const forms = (s?.choices ?? []).map(formOf);

      it('offers ten distinct, existing species at level 5', () => {
        expect(s?.level).toBe(STARTER_LEVEL);
        expect(s?.choices).toHaveLength(10);
        expect(new Set(s?.choices).size).toBe(10);
        for (const [i, f] of forms.entries()) expect(f, s?.choices[i]).toBeDefined();
      });

      it('offers first stages of evolving families with full data and art', () => {
        for (const f of forms) {
          if (!f) continue;
          const fam = CONTENT.families.get(f.familyId);
          expect(fam, f.id).toBeDefined();
          expect(f.stage, f.id).toBe(1);
          expect(fam?.root, f.id).toBe(f.id);
          expect(f.legendary ?? false, f.id).toBe(false);
          expect(fam?.forms.length ?? 0, `${f.id} evolves`).toBeGreaterThan(1);
          expect(BRIEF_LOADERS[`./families/${f.familyId}/brief.ts`], `${f.id} brief`).toBeDefined();
          for (const id of fam?.forms ?? []) {
            expect(formOf(id), `${f.familyId}: form ${id}`).toBeDefined();
            expect(bakedForms.has(id), `${f.familyId}: art for ${id}`).toBe(true);
          }
        }
      });

      it("offers species from the region's roster, none a common first-leg catch", () => {
        const pack = regionPacks().get(regionId);
        const inRegion = new Set<string>([
          ...(pack?.habitats ?? []).flatMap((h) => h.slots.map((x) => x.formId as string)),
          ...(pack?.catalog ? [...pack.catalog.exclusive, ...pack.catalog.shared] : []),
        ]);
        for (const id of s?.choices ?? []) {
          expect(inRegion.has(id), `${id} lives in ${regionId}`).toBe(true);
          const common = (report?.slots ?? []).filter((x) => x.formId === id && x.share >= MIN_SHARE);
          expect(
            common.map((x) => `${x.habitatId} ${Math.round(x.share * 100)}%`),
            `${id} on the first leg`,
          ).toEqual([]);
        }
      });

      it('offers ten different primary types', () => {
        expect(new Set(forms.map((f) => f?.types[0])).size).toBe(10);
      });

      it('keeps its original cyclic counter triangle', () => {
        const [a, b, c] = forms;
        if (!a || !b || !c) throw new Error('missing forms');
        const types = [a, b, c].flatMap((f) => f.types);
        expect(new Set(types).size, types.join(',')).toBe(types.length);
        expect(beats(a, b), `${a.id} beats ${b.id}`).toBe(true);
        expect(beats(b, c), `${b.id} beats ${c.id}`).toBe(true);
        expect(beats(c, a), `${c.id} beats ${a.id}`).toBe(true);
      });

      it("answers the first hall's main type and is never walled by it", () => {
        const main = report?.mainType;
        expect(main).toBeDefined();
        if (!main) return;
        const se = forms.filter((f) => f && best(f, true, [main]) >= 2);
        expect(se.length, `a same-type 2x answer to ${main}`).toBeGreaterThan(0);
        for (const f of forms)
          if (f) expect(best(f, false, [main]), `${f.id} vs ${main}`).toBeGreaterThanOrEqual(1);
      });
    });
  }
});
