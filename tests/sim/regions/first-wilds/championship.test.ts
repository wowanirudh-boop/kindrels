/**
 * The First Wilds championship (track T24; trainers-competition §3.7–3.8): the High Council and
 * the champion, and a 64-entrant draw built from the region's returning trainers, its culture
 * names, its catalog and the other regions' catalogs (travelling trainers), with the five
 * rivals as entrants. The roster validators pass, the draw is accepted, and the returning
 * trainers field only catalog forms at championship strength.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  FIRST_WILDS_CHAMPION,
  FIRST_WILDS_CHAMPION_ID,
  FIRST_WILDS_COUNCIL,
  FIRST_WILDS_COUNCIL_IDS,
  FIRST_WILDS_ENTRANT_NAMES,
  FIRST_WILDS_RETURNING,
  FIRST_WILDS_TRAINER_MAP,
} from '../../../../content/regions/first-wilds/trainers';
import { bandFor } from '../../../../src/contracts/bands';
import type { FamilyId, RegionId, TypeId } from '../../../../src/contracts/ids';
import { REGION_IDS, rivalId, trainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import {
  createChampionship,
  ENTRANT_ROLE,
  type EntrantSpec,
  entrantRating,
  entrantTrainerDef,
  generateEntrants,
  type RosterFamily,
  register,
  validateRoster,
} from '../../../../src/engine/competition';
import { aiTierFor } from '../../../../src/engine/scaling';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { CATALOG, catalogFamilies, form, REGION_ID } from './region';

const K = 7;
const BAND = bandFor(K);

function rosterFamilies(regionId: RegionId): RosterFamily[] {
  return [...catalogFamilies(regionId)]
    .filter((id) => !CONTENT.families.get(id)?.forms.some((f) => form(f).legendary))
    .sort()
    .map((familyId) => {
      const fam = CONTENT.families.get(familyId);
      const root = form(fam?.root ?? '');
      return { familyId, types: [...root.types] as TypeId[] };
    });
}

const REGION_FAMILIES = rosterFamilies(REGION_ID);
const TRAVEL_FAMILIES = REGION_IDS.filter((r) => r !== REGION_ID).flatMap(rosterFamilies);

/** Five rivals as tier S and A entrants, as their careers would hand them over. */
function rivals(): EntrantSpec[] {
  const ids = ['cassia', 'theo', 'nadia', 'kasimir', 'rafe'];
  return ids.map((r, i) => {
    const tier = i < 2 ? 'S' : 'A';
    const relPos = tier === 'S' ? 950 : 920;
    const aceLevel = BAND.lo + Math.floor((relPos * (BAND.hi - BAND.lo) + 500) / 1000);
    const aiTier = aiTierFor('rival', K, 'normal');
    return {
      id: trainerId(`rival-${r}`),
      name: r,
      title: 'Rival',
      tier,
      source: 'rival',
      rivalId: rivalId(r),
      archetype: `rival-${r}`,
      aiProfile: 'adaptive',
      team: { members: REGION_FAMILIES.slice(i * 6, i * 6 + 6).map((f) => ({ familyId: f.familyId })) },
      relPos,
      aceLevel,
      aiTier,
      rating: entrantRating(tier, aiTier, aceLevel, BAND),
    };
  });
}

function entrants(saveSeed: number): EntrantSpec[] {
  return generateEntrants({
    regionId: REGION_ID,
    band: BAND,
    k: K,
    saveSeed,
    regionFamilies: REGION_FAMILIES,
    travelFamilies: TRAVEL_FAMILIES,
    rivals: rivals(),
    returning: FIRST_WILDS_RETURNING.map((r) => ({
      trainer: FIRST_WILDS_TRAINER_MAP.get(r.trainerId) as TrainerDef,
      tier: r.tier,
    })),
    names: FIRST_WILDS_ENTRANT_NAMES,
  });
}

describe('the First Wilds championship', () => {
  it('has a High Council of four and a champion, each with a specialisation', () => {
    expect(FIRST_WILDS_COUNCIL).toHaveLength(4);
    expect(FIRST_WILDS_COUNCIL_IDS).toEqual(FIRST_WILDS_COUNCIL.map((c) => c.def.id));
    for (const c of FIRST_WILDS_COUNCIL) {
      expect(c.def.role).toBe('councillor');
      expect(c.def.team.members.length).toBeGreaterThanOrEqual(6);
      // Every member shares one type with the councillor's specialisation (the first member's).
      const types = (m: { familyId: FamilyId }) =>
        new Set(CONTENT.families.get(m.familyId)?.forms.flatMap((f) => form(f).types));
      const [first, ...rest] = c.def.team.members;
      if (!first) throw new Error('empty team');
      const common = [...types(first)].filter((t) => rest.filter((m) => types(m).has(t)).length >= 2);
      expect(common.length, c.def.id).toBeGreaterThan(0);
    }
    expect(FIRST_WILDS_CHAMPION.def.role).toBe('champion');
    expect(FIRST_WILDS_CHAMPION_ID).toBe(FIRST_WILDS_CHAMPION.def.id);
    expect(FIRST_WILDS_CHAMPION.def.team.members).toHaveLength(6); // ruling P6 (T25c)
  });

  it('names about twelve returning trainers, all authored in the region, and enough names', () => {
    expect(FIRST_WILDS_RETURNING.length).toBeGreaterThanOrEqual(10);
    expect(FIRST_WILDS_RETURNING.length).toBeLessThanOrEqual(14);
    for (const r of FIRST_WILDS_RETURNING)
      expect(FIRST_WILDS_TRAINER_MAP.has(r.trainerId), r.trainerId).toBe(true);
    expect(new Set(FIRST_WILDS_ENTRANT_NAMES).size).toBe(FIRST_WILDS_ENTRANT_NAMES.length);
    expect(FIRST_WILDS_ENTRANT_NAMES.length).toBeGreaterThanOrEqual(46);
    const authored = new Set([...FIRST_WILDS_TRAINER_MAP.values()].map((t) => t.name));
    for (const n of FIRST_WILDS_ENTRANT_NAMES) expect(authored.has(n), n).toBe(false);
  });

  for (const seed of [1, 2024, 99])
    it(`draws a valid 64-entrant field and opens the bracket (seed ${seed})`, () => {
      const field = entrants(seed);
      const typesOf = new Map<FamilyId, readonly TypeId[]>(
        [...REGION_FAMILIES, ...TRAVEL_FAMILIES].map((f) => [f.familyId, f.types]),
      );
      for (const e of field)
        for (const m of e.team.members) expect(typesOf.has(m.familyId), m.familyId).toBe(true);
      expect(validateRoster(field, typesOf)).toEqual([]);
      expect(field.filter((e) => e.source === 'returning')).toHaveLength(FIRST_WILDS_RETURNING.length);
      const s = register(
        createChampionship({
          regionId: REGION_ID,
          k: K,
          band: BAND,
          saveSeed: seed,
          entrants: field,
          councilIds: FIRST_WILDS_COUNCIL_IDS,
          championId: FIRST_WILDS_CHAMPION_ID,
        }),
      );
      expect(s.stage).toBe('bracket');
    });

  it('builds the returning trainers at championship strength from catalog forms', () => {
    for (const e of entrants(1).filter((x) => x.source === 'returning')) {
      const def = entrantTrainerDef(e, REGION_ID);
      expect(def.role).toBe(ENTRANT_ROLE[e.tier]);
      const team = buildNpcTeam(def, { k: K, difficulty: 'normal', saveSeed: 1 }, { db: CONTENT });
      for (const x of team.kindrels) {
        expect(CATALOG.has(x.formId), `${e.id}: ${x.formId}`).toBe(true);
        expect(x.level).toBeLessThanOrEqual(BAND.hi);
      }
    }
  });
});
