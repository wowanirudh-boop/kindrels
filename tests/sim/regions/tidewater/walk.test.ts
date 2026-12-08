/**
 * The Tidewater region sim (track T24): walks the region in story order at k = 0 (visited
 * first) and k = 7 (visited last), building every trainer's team and rolling every habitat,
 * and checks the level bands: every level inside the band, wild levels below the halls that
 * follow them, hall masters rising hall by hall above their hall trainers and the routes before
 * them, the High Council and the champion at the top. Then it generates the 63 championship
 * entrants from the region's data and starts the championship.
 */

import { describe, expect, it } from 'vitest';
import {
  TIDEWATER_CHAMPION,
  TIDEWATER_CHAMPIONSHIP,
  TIDEWATER_COUNCIL_TRAINERS,
  TIDEWATER_HALLS,
  TIDEWATER_ROSTER_FAMILIES,
  TIDEWATER_TRAINER_DEFS,
} from '../../../../content/regions/tidewater/trainers';
import { bandFor, type LevelBand, levelAt, rollLevel } from '../../../../src/contracts/bands';
import type { FamilyId, RegionId, TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import {
  createChampionship,
  entrantTrainerDef,
  generateEntrants,
  type RosterFamily,
  validateRoster,
} from '../../../../src/engine/competition';
import { createRng } from '../../../../src/engine/rng';
import { buildNpcTeam, npcLevelAt } from '../../../../src/engine/trainers';
import { CATALOG_FORMS, CATALOGS, CONTENT, familiesOf, familyForms, TIDEWATER_HABITATS } from './fixture';

const DEFS = TIDEWATER_TRAINER_DEFS;
const byId = new Map<string, TrainerDef>(DEFS.map((t) => [t.id, t]));
const trainer = (id: string) => byId.get(id) as TrainerDef;

/** The story walk: every trainer in story order (ties by band position). */
const WALK = [...DEFS].sort((a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0]);

function levels(t: TrainerDef, k: number, seed = 11): number[] {
  return buildNpcTeam(t, { k, difficulty: 'normal', saveSeed: seed }, { db: CONTENT }).kindrels.map(
    (x) => x.level,
  );
}

const ace = (t: TrainerDef, k: number) => Math.max(...levels(t, k));

for (const k of [0, 7]) {
  describe(`walking Tidewater at k = ${k}`, () => {
    const band: LevelBand = bandFor(k);

    it('keeps every trainer level inside the band, the ace at its band position', () => {
      for (const t of WALK)
        for (const seed of [1, 2, 3]) {
          const ls = levels(t, k, seed);
          for (const l of ls) {
            expect(l, t.id).toBeGreaterThanOrEqual(band.lo);
            expect(l, t.id).toBeLessThanOrEqual(band.hi);
          }
          const top = Math.max(...ls);
          expect(top, t.id).toBeGreaterThanOrEqual(
            npcLevelAt(band, t.relLevel[0], t, { k, difficulty: 'normal' }),
          );
          expect(top, t.id).toBeLessThanOrEqual(
            npcLevelAt(band, t.relLevel[1], t, { k, difficulty: 'normal' }),
          );
        }
    });

    it('rolls every wild level inside the band', () => {
      const rng = createRng(5).fork('wild');
      for (const h of TIDEWATER_HABITATS)
        for (const s of h.slots)
          for (let i = 0; i < 8; i++) {
            const l = rollLevel(band, s.relLevel, rng);
            expect(l, `${h.id} ${s.formId}`).toBeGreaterThanOrEqual(band.lo);
            expect(l, `${h.id} ${s.formId}`).toBeLessThanOrEqual(band.hi);
          }
    });

    it('raises the hall masters hall by hall, above their hall trainers and every earlier route', () => {
      let last = 0;
      for (const h of TIDEWATER_HALLS) {
        const master = trainer(h.hallMasterId);
        const a = ace(master, k);
        expect(a, h.id).toBeGreaterThan(last);
        last = a;
        for (const j of h.juniorTrainerIds) expect(ace(trainer(j), k), j).toBeLessThanOrEqual(a);
        for (const t of WALK.filter((x) => x.role === 'route' && x.storyPos < h.storyPos))
          expect(ace(t, k), `${t.id} before ${h.id}`).toBeLessThanOrEqual(a);
      }
    });

    it('keeps wild levels below the hall masters that follow the habitat', () => {
      // The first hall comes after the flats; the last after everything but the champion's city.
      const firstHall = trainer(TIDEWATER_HALLS[0]?.hallMasterId as string);
      const lastHall = trainer(TIDEWATER_HALLS[5]?.hallMasterId as string);
      const flats = TIDEWATER_HABITATS.filter((h) => h.id.startsWith('glasswater-'));
      for (const h of flats)
        for (const s of h.slots) expect(levelAt(band, s.relLevel[1]), h.id).toBeLessThan(ace(firstHall, k));
      for (const h of TIDEWATER_HABITATS)
        for (const s of h.slots) expect(levelAt(band, s.relLevel[1]), h.id).toBeLessThan(ace(lastHall, k));
    });

    it('ends near the top of the band: High Council 96–99%, the champion at 93% (ruling P6)', () => {
      TIDEWATER_COUNCIL_TRAINERS.forEach((s, i) => {
        expect(ace(s.def, k)).toBe(levelAt(band, 960 + 10 * i));
      });
      expect(ace(TIDEWATER_CHAMPION.def, k)).toBe(levelAt(band, 930)); // ruling P6 (T25c)
      const lastHall = trainer(TIDEWATER_HALLS[5]?.hallMasterId as string);
      expect(ace(TIDEWATER_COUNCIL_TRAINERS[0]?.def as TrainerDef, k)).toBeGreaterThan(ace(lastHall, k));
    });

    it('generates a legal 63-entrant roster and starts the championship', () => {
      const rosterFamily = (f: FamilyId): RosterFamily => ({
        familyId: f,
        types: familyForms(f)[0]?.types ?? [],
      });
      const regionFamilies = TIDEWATER_ROSTER_FAMILIES.map(rosterFamily);
      // At k = 7 the other seven regions are complete: travelling trainers bring their families,
      // limited (as here) to families that stay inside their own catalog.
      const travel = new Set<FamilyId>();
      if (k === 7)
        for (const [id, c] of CATALOGS) {
          if (id === 'tidewater') continue;
          const forms = new Set([...c.exclusive, ...c.shared]);
          for (const f of familiesOf(c))
            if (
              !TIDEWATER_ROSTER_FAMILIES.includes(f) &&
              familyForms(f).every((x) => forms.has(x.id) && !x.legendary)
            )
              travel.add(f);
        }
      const travelFamilies = [...travel].sort().map(rosterFamily);
      const entrants = generateEntrants({
        regionId: 'tidewater' as RegionId,
        band,
        k,
        saveSeed: 42,
        regionFamilies,
        travelFamilies,
        rivals: [],
        returning: TIDEWATER_CHAMPIONSHIP.returning.map((r) => ({
          trainer: trainer(r.trainerId),
          tier: r.tier,
        })),
        names: TIDEWATER_CHAMPIONSHIP.names,
      });
      const typesOf = new Map(
        [...regionFamilies, ...travelFamilies].map((f) => [f.familyId, f.types] as const),
      );
      for (const t of DEFS)
        for (const m of t.team.members) typesOf.set(m.familyId, familyForms(m.familyId)[0]?.types ?? []);
      expect(validateRoster(entrants, typesOf)).toEqual([]);
      for (const e of entrants) {
        const def = entrantTrainerDef(e, 'tidewater' as RegionId);
        const team = buildNpcTeam(def, { k, band, difficulty: 'normal', saveSeed: 42 }, { db: CONTENT });
        for (const kin of team.kindrels) {
          expect(kin.level, e.id).toBeGreaterThanOrEqual(band.lo);
          expect(kin.level, e.id).toBeLessThanOrEqual(band.hi);
          if (k === 0) expect(CATALOG_FORMS.has(kin.formId), `${e.id} fields ${kin.formId}`).toBe(true);
        }
      }
      const state = createChampionship({
        regionId: 'tidewater' as RegionId,
        k,
        band,
        saveSeed: 42,
        entrants,
        councilIds: [...TIDEWATER_CHAMPIONSHIP.councilIds] as TrainerId[],
        championId: TIDEWATER_CHAMPIONSHIP.championId,
      });
      expect(state.entrants).toHaveLength(63);
      expect(state.councilIds).toHaveLength(4);
    });
  });
}
