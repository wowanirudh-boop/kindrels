/**
 * The Starwell region sim (track T24): walks the region in story order at k = 0 (visited first)
 * and k = 7 (visited last), building every trainer's team as its battle would, and checks the
 * level bands: each ace inside its band position, no trainer weaker than its area's wild Kindrels,
 * field trainers below the next hall master, hall masters rising, and the championship on top.
 * It then generates the 64-entrant field from the region's data and runs the roster validators.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { STARWELL_HABITATS } from '../../../../content/regions/starwell/habitats/wild';
import {
  STARWELL_CHAMPION,
  STARWELL_CHAMPION_ID,
  STARWELL_COUNCIL,
  STARWELL_COUNCIL_IDS,
  STARWELL_ENTRANT_NAMES,
  STARWELL_RETURNING,
  STARWELL_TRAINERS,
} from '../../../../content/regions/starwell/trainers';
import { bandFor, type LevelBand, levelAt } from '../../../../src/contracts/bands';
import type { AreaId, FamilyId, RegionId, TypeId } from '../../../../src/contracts/ids';
import type { NpcTeam } from '../../../../src/contracts/npcTeam';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import {
  createChampionship,
  ENTRANT_BAND_POS,
  entrantTrainerDef,
  generateEntrants,
  REGIONAL_CHAMPION_BAND_POS,
  type RosterFamily,
  validateRoster,
} from '../../../../src/engine/competition';
import { buildNpcTeam, npcLevelAt } from '../../../../src/engine/trainers';
import { AREA_OF, CATALOG_FORMS, compileAll, familyForms, nextMaster, TRAINERS } from './_region';

const REGION = 'starwell' as RegionId;
const SEED = 20261207;
const AREAS = compileAll();

/** The lowest wild band position of an area's habitats, if it has any. */
function wildFloor(areaId: string): number | undefined {
  const zones = AREAS.get(areaId as AreaId)?.habitats.map((z) => z.habitatId) ?? [];
  const lows = STARWELL_HABITATS.filter((h) => zones.includes(h.id)).flatMap((h) =>
    h.slots.map((s) => s.relLevel[0]),
  );
  return lows.length ? Math.min(...lows) : undefined;
}

const ace = (team: NpcTeam) => team.kindrels[0]?.level ?? 0;
const build = (t: TrainerDef, k: number, band: LevelBand) =>
  buildNpcTeam(t, { k, band, difficulty: 'normal', saveSeed: SEED }, { db: CONTENT });

/** Families the bracket may draw: catalog families, no legendaries, every final form in the catalog. */
function regionFamilies(): RosterFamily[] {
  const fams = new Set([...CATALOG_FORMS].map((id) => CONTENT.forms.get(id)?.familyId as FamilyId));
  return [...fams]
    .filter((f) => familyForms(f).every((x) => !x.legendary && (!x.final || CATALOG_FORMS.has(x.id))))
    .sort()
    .map((familyId) => {
      const root = familyForms(familyId).find((x) => x.stage === 1);
      return { familyId, types: [...(root?.types ?? [])] as TypeId[] };
    });
}

for (const k of [0, 7])
  describe(`walking Starwell at k = ${k}`, () => {
    const band = bandFor(k);
    const walk = STARWELL_TRAINERS.filter((t) => t.role !== 'councillor' && t.role !== 'champion')
      .slice()
      .sort((a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0]);
    const built = new Map(walk.map((t) => [t.id, build(t, k, band)]));

    it('builds every team inside its band position, from catalog forms', () => {
      for (const t of walk) {
        const team = built.get(t.id) as NpcTeam;
        const lv = ace(team);
        expect(lv, t.id).toBeGreaterThanOrEqual(
          npcLevelAt(band, t.relLevel[0], t, { k, difficulty: 'normal' }),
        );
        expect(lv, t.id).toBeLessThanOrEqual(npcLevelAt(band, t.relLevel[1], t, { k, difficulty: 'normal' }));
        for (const x of team.kindrels) {
          expect(x.level, t.id).toBeLessThanOrEqual(lv);
          expect(x.level, t.id).toBeGreaterThanOrEqual(band.lo);
          expect(CATALOG_FORMS.has(x.formId), `${t.id} ${x.formId}`).toBe(true);
        }
      }
    });

    it('never puts a trainer below its area’s weakest wild Kindrels', () => {
      for (const t of walk) {
        const floor = wildFloor(AREA_OF.get(t.id) ?? '');
        if (floor !== undefined)
          expect(ace(built.get(t.id) as NpcTeam), t.id).toBeGreaterThanOrEqual(levelAt(band, floor));
      }
    });

    it('keeps field trainers at or below the next hall master, and the masters rising', () => {
      for (const t of walk) {
        if (t.role === 'hallMaster') continue;
        const next = nextMaster(t.storyPos);
        if (next)
          expect(ace(built.get(t.id) as NpcTeam), `${t.id} vs ${next.id}`).toBeLessThanOrEqual(
            ace(built.get(next.id) as NpcTeam),
          );
      }
      const masters = walk.filter((t) => t.role === 'hallMaster').map((t) => ace(built.get(t.id) as NpcTeam));
      expect(masters).toHaveLength(6);
      for (let i = 1; i < masters.length; i++)
        expect(masters[i]).toBeGreaterThanOrEqual(masters[i - 1] as number);
      if (k === 0) expect(new Set(masters).size).toBe(6);
    });

    it('puts the High Council and the champion above everyone else', () => {
      const field = Math.max(...[...built.values()].map(ace));
      const council = STARWELL_COUNCIL.map((c) => ace(build(c, k, band)));
      for (const [i, lv] of council.entries()) {
        const c = STARWELL_COUNCIL[i] as TrainerDef;
        expect(lv, c.id).toBe(levelAt(band, c.relLevel[0]));
        expect(lv, c.id).toBeGreaterThan(field);
      }
      const champ = build(STARWELL_CHAMPION, k, band);
      // Champion (integrator ruling P6, provisional): ace at most 2 levels above band position 900.
      expect(ace(champ)).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS));
      expect(ace(champ) - levelAt(band, 900)).toBeLessThanOrEqual(2);
      for (const x of champ.kindrels) expect(CATALOG_FORMS.has(x.formId), x.formId).toBe(true);
    });

    it('draws a 64-entrant field from the region’s data that passes the roster validators', () => {
      const families = regionFamilies();
      const entrants = generateEntrants({
        regionId: REGION,
        band,
        k,
        saveSeed: SEED,
        regionFamilies: families,
        travelFamilies: [],
        rivals: [],
        returning: STARWELL_RETURNING.map((r) => ({
          trainer: TRAINERS.get(r.trainerId) as TrainerDef,
          tier: r.tier,
        })),
        names: STARWELL_ENTRANT_NAMES,
      });
      const typesOf = new Map(families.map((f) => [f.familyId, f.types]));
      for (const t of STARWELL_TRAINERS)
        for (const m of t.team.members)
          if (!typesOf.has(m.familyId)) typesOf.set(m.familyId, familyForms(m.familyId)[0]?.types ?? []);
      expect(validateRoster(entrants, typesOf)).toEqual([]);
      expect(entrants.filter((e) => e.source === 'returning')).toHaveLength(STARWELL_RETURNING.length);
      for (const e of entrants) {
        const team = buildNpcTeam(
          entrantTrainerDef(e, REGION),
          { k, band, difficulty: 'normal', saveSeed: SEED },
          { db: CONTENT },
        );
        expect(ace(team), e.id).toBe(levelAt(band, ENTRANT_BAND_POS[e.tier]));
        for (const x of team.kindrels) expect(CATALOG_FORMS.has(x.formId), `${e.id} ${x.formId}`).toBe(true);
      }
      const state = createChampionship({
        regionId: REGION,
        k,
        band,
        saveSeed: SEED,
        entrants,
        councilIds: STARWELL_COUNCIL_IDS,
        championId: STARWELL_CHAMPION_ID,
      });
      expect(state.councilIds).toEqual([...STARWELL_COUNCIL_IDS]);
    });
  });
