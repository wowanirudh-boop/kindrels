/**
 * The Canopy region sim (track T24): walks the region in its intended order at k = 0 (first
 * region) and k = 7 (last), builds every trainer met on the way, and checks the level bands:
 * every Kindrel inside the band, wild levels and trainer levels rising along the walk, each hall
 * master above the trainers before it, and the championship at the top of the band. Then it draws
 * the 64-entrant championship from the region's pool and checks the roster and the teams.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { CANOPY_CATALOG, CANOPY_HABITATS } from '../../../../content/regions/canopy/habitats/wild';
import {
  CANOPY_CHAMPION,
  CANOPY_CHAMPION_ID,
  CANOPY_COUNCIL,
  CANOPY_COUNCIL_IDS,
  CANOPY_DOMINION_DOCTRINE,
  CANOPY_ENTRANT_NAMES,
  CANOPY_HALLS,
  CANOPY_PLACEMENTS,
  CANOPY_RETURNING,
  CANOPY_TRAINERS,
  CANOPY_WALK,
  canopyRosterFamilies,
} from '../../../../content/regions/canopy/trainers';
import { bandFor, type LevelBand, levelAt } from '../../../../src/contracts/bands';
import type { AreaId, FamilyId, FormId, HabitatId, TrainerId, TypeId } from '../../../../src/contracts/ids';
import type { ScalingCtx, TrainerDef } from '../../../../src/contracts/trainer';
import {
  COUNCIL_BAND_POS,
  createChampionship,
  entrantTrainerDef,
  generateEntrants,
  REGIONAL_CHAMPION_BAND_POS,
  register,
  validateRoster,
} from '../../../../src/engine/competition';
import { doctrineCtx, type FactionDoctrine } from '../../../../src/engine/halls';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { allAreas } from '../../world/allAreas';

const CATALOG = new Set<FormId>([...CANOPY_CATALOG.exclusive, ...CANOPY_CATALOG.shared]);
const DOCTRINE = CANOPY_DOMINION_DOCTRINE as FactionDoctrine;
const SEEDS = [1, 7, 42, 0xc0ffee];

const ctx = (k: number, saveSeed: number): ScalingCtx => ({ k, difficulty: 'normal', saveSeed });
const levels = (t: TrainerDef, k: number, seed: number) =>
  buildNpcTeam(t, t.factionId === 'dominion' ? doctrineCtx(ctx(k, seed), DOCTRINE) : ctx(k, seed), {
    db: CONTENT,
  }).kindrels.map((x) => x.level);

const placedIn = (areaId: string) =>
  CANOPY_PLACEMENTS.filter((p) => p.areaId === areaId).map(
    (p) => CANOPY_TRAINERS.find((t) => t.id === p.trainerId) as TrainerDef,
  );

/** Wild habitats per area, from the compiled world. */
function habitatsByArea(): Map<string, HabitatId[]> {
  const out = new Map<string, HabitatId[]>();
  for (const a of allAreas().values())
    if (a.meta.regionId === 'canopy')
      out.set(a.meta.id, [...new Set(a.habitats.map((h) => h.habitatId as HabitatId))]);
  return out;
}

for (const k of [0, 7])
  describe(`walking the Canopy Ruins at k = ${k}`, () => {
    const band: LevelBand = bandFor(k);
    const inBand = (l: number) => l >= band.lo && l <= band.hi;

    it('builds every trainer met on the walk inside the band, rising area by area', () => {
      const habitats = habitatsByArea();
      let lastHallAce = 0;
      let routeMaxSinceHall = 0;
      let prevMin = 0;
      const log: string[] = [];
      for (const step of CANOPY_WALK) {
        const trainers = placedIn(step.areaId);
        const built = trainers.map((t) => ({ t, lv: SEEDS.flatMap((s) => levels(t, k, s)) }));
        for (const { t, lv } of built)
          for (const l of lv)
            expect(inBand(l), `${t.id} level ${l} outside ${band.lo}–${band.hi}`).toBe(true);
        // Wild levels here, from the habitats placed in the area.
        for (const hid of habitats.get(step.areaId) ?? []) {
          const h = CANOPY_HABITATS.find((x) => x.id === hid);
          for (const s of h?.slots ?? []) {
            expect(inBand(levelAt(band, s.relLevel[0]))).toBe(true);
            expect(inBand(levelAt(band, s.relLevel[1]))).toBe(true);
          }
        }
        if (built.length === 0) continue;
        const aces = built.map(({ lv }) => Math.max(...lv));
        const lows = built.map(({ t }) => levelAt(band, t.relLevel[0]));
        // Trainers never drop below where the previous outdoor area's trainers started (hall
        // trainers sit higher, so a hall does not raise the floor for the next route).
        expect(Math.min(...lows), step.areaId).toBeGreaterThanOrEqual(prevMin);
        if (step.hall === undefined) prevMin = Math.min(...lows);
        if (step.hall !== undefined) {
          const master = trainers.find((t) => t.role === 'hallMaster') as TrainerDef;
          const masterAce = Math.min(...SEEDS.map((s) => Math.max(...levels(master, k, s))));
          expect(masterAce, `hall ${step.hall} vs the route before it`).toBeGreaterThanOrEqual(
            routeMaxSinceHall,
          );
          expect(masterAce, `hall ${step.hall} vs the hall before it`).toBeGreaterThan(lastHallAce);
          // Hall trainers sit at or below their master.
          for (const { t, lv } of built)
            if (t.role !== 'hallMaster') expect(Math.max(...lv), t.id).toBeLessThanOrEqual(masterAce);
          log.push(`hall ${step.hall} ${master.name}: ace ${masterAce}`);
          lastHallAce = masterAce;
          routeMaxSinceHall = 0;
        } else routeMaxSinceHall = Math.max(routeMaxSinceHall, ...aces);
      }
      expect(log).toHaveLength(CANOPY_HALLS.length);
    });

    it('puts the High Council and the champion at the top of the band', () => {
      CANOPY_COUNCIL.forEach((t, i) => {
        expect(t.relLevel).toEqual([COUNCIL_BAND_POS[i], COUNCIL_BAND_POS[i]]);
        const lv = levels(t, k, 1);
        expect(lv[0]).toBe(levelAt(band, COUNCIL_BAND_POS[i] as number));
        for (const l of lv) expect(inBand(l), t.id).toBe(true);
        expect(lv.length).toBeGreaterThanOrEqual(6);
      });
      const champ = levels(CANOPY_CHAMPION, k, 1);
      // Champion (integrator ruling P6, provisional): six Kindrels, ace at most 2 levels above 900.
      expect(CANOPY_CHAMPION.relLevel).toEqual([REGIONAL_CHAMPION_BAND_POS, REGIONAL_CHAMPION_BAND_POS]);
      expect(champ[0]).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS));
      expect((champ[0] ?? 0) - levelAt(band, 900)).toBeLessThanOrEqual(2);
      expect(champ).toHaveLength(6);
      const lastHall = CANOPY_HALLS[CANOPY_HALLS.length - 1];
      expect(levelAt(band, CANOPY_COUNCIL[0]?.relLevel[0] ?? 0)).toBeGreaterThan(
        levelAt(band, lastHall?.relLevel[1] ?? 0),
      );
    });

    it('draws a legal 64-entrant championship from the region’s pool, fielding only catalog forms', () => {
      const pool = canopyRosterFamilies(CONTENT);
      const typesOf = new Map<FamilyId, readonly TypeId[]>(pool.map((f) => [f.familyId, f.types]));
      for (const r of CANOPY_RETURNING)
        for (const m of r.trainer.team.members) {
          const fam = CONTENT.families.get(m.familyId);
          const form = CONTENT.forms.get((m.formOverride ?? fam?.root) as FormId);
          if (!typesOf.has(m.familyId) && form) typesOf.set(m.familyId, form.types);
        }
      const entrants = generateEntrants({
        regionId: 'canopy',
        band,
        k,
        saveSeed: 0x5eed + k,
        regionFamilies: pool,
        travelFamilies: [],
        rivals: [],
        returning: CANOPY_RETURNING,
        names: CANOPY_ENTRANT_NAMES,
      });
      expect(validateRoster(entrants, typesOf)).toEqual([]);
      expect(entrants.filter((e) => e.source === 'returning')).toHaveLength(CANOPY_RETURNING.length);
      // Generated entrants take culture names, not placeholders.
      for (const e of entrants.filter((x) => x.source === 'generated'))
        expect(CANOPY_ENTRANT_NAMES, e.id).toContain(e.name);
      const outside: string[] = [];
      for (const e of entrants) {
        const team = buildNpcTeam(entrantTrainerDef(e, 'canopy'), ctx(k, 3), { db: CONTENT });
        for (const x of team.kindrels) if (!CATALOG.has(x.formId)) outside.push(`${e.id}: ${x.formId}`);
        for (const x of team.kindrels) expect(inBand(x.level), e.id).toBe(true);
      }
      expect(outside).toEqual([]);
      const s = register(
        createChampionship({
          regionId: 'canopy',
          k,
          band,
          saveSeed: 9,
          entrants,
          councilIds: CANOPY_COUNCIL_IDS,
          championId: CANOPY_CHAMPION_ID,
        }),
      );
      expect(s.stage).toBe('bracket');
      expect(s.councilIds).toEqual(CANOPY_COUNCIL.map((t) => t.id as TrainerId));
    });
  });

describe('the Canopy roster pool', () => {
  it('draws on most of the region’s families, all rooted in the catalog', () => {
    const pool = canopyRosterFamilies(CONTENT);
    expect(pool.length).toBeGreaterThanOrEqual(60);
    for (const f of pool) {
      const fam = CONTENT.families.get(f.familyId);
      expect(CATALOG.has(fam?.root as FormId), f.familyId).toBe(true);
    }
    // Every placement's area is a Canopy area.
    const areas = allAreas();
    for (const p of CANOPY_PLACEMENTS) expect(areas.get(p.areaId as AreaId)?.meta.regionId).toBe('canopy');
  });
});
