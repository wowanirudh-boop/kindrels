/**
 * The Terrace Highlands region sim (track T24): walks the region in story order at k = 0 (the
 * first region visited) and k = 7 (the last), builds every trainer's team with T10's
 * `buildNpcTeam` over the real content, and checks the level bands, the stages, and the AI
 * tier and kit the completed-region count gives. It also generates the 63-entrant roster from
 * the region's pool and builds every entrant's team.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { TERRACE_HABITATS } from '../../../../content/regions/terrace/habitats/terrace';
import {
  CONTINUUM_DOCTRINE,
  TERRACE_AREA_STORY,
  TERRACE_CHAMPION,
  TERRACE_COUNCIL,
  TERRACE_ENTRANT_NAMES,
  TERRACE_HALL_IDS,
  TERRACE_HALLS,
  TERRACE_PLACEMENTS,
  TERRACE_RETURNING,
  TERRACE_ROSTER_FAMILY_IDS,
  TERRACE_TRAINERS,
  TERRACE_TRAINERS_BY_ID,
} from '../../../../content/regions/terrace/trainers';
import { bandFor, levelAt } from '../../../../src/contracts/bands';
import type { AreaId, TrainerId } from '../../../../src/contracts/ids';
import type { NpcTeam } from '../../../../src/contracts/npcTeam';
import type { ScalingCtx, TrainerDef } from '../../../../src/contracts/trainer';
import { REGIONAL_CHAMPION_BAND_POS } from '../../../../src/engine/competition';
import { entrantTrainerDef } from '../../../../src/engine/competition/entrant';
import { generateEntrants, validateRoster } from '../../../../src/engine/competition/rosterGen';
import { doctrineCtx } from '../../../../src/engine/halls';
import { aiTierFor, KIT_UNLOCK, kitTierFor, npcStage } from '../../../../src/engine/scaling';
import {
  buildNpcTeam,
  npcAiTierOf,
  npcLevelAt,
  npcTeamSize,
  teamOnDifficulty,
} from '../../../../src/engine/trainers';
import { AREAS, CATALOG_FORMS, familyForms } from './fixture';

const SEED = 20261207;

function build(t: TrainerDef, k: number, difficulty: ScalingCtx['difficulty'] = 'normal'): NpcTeam {
  const base: ScalingCtx = { k, difficulty, saveSeed: SEED };
  const ctx = t.factionId ? doctrineCtx(base, CONTINUUM_DOCTRINE) : base;
  return buildNpcTeam(t, ctx, { db: CONTENT });
}

/** The wild level window of the habitats in an area, in per mille (undefined: none). */
function wildWindow(areaId: string): readonly [number, number] | undefined {
  const zones = new Set<string>();
  for (const z of TERRACE_HABITATS) {
    const placed = TERRACE_HABITAT_AREAS.get(z.id);
    if (placed?.includes(areaId)) zones.add(z.id);
  }
  const rel = TERRACE_HABITATS.filter((h) => zones.has(h.id)).flatMap((h) => h.slots.map((s) => s.relLevel));
  if (rel.length === 0) return undefined;
  return [Math.min(...rel.map((r) => r[0])), Math.max(...rel.map((r) => r[1]))];
}

const TERRACE_HABITAT_AREAS = new Map<string, string[]>();
for (const a of AREAS.values())
  for (const z of a.habitats)
    TERRACE_HABITAT_AREAS.set(z.habitatId, [...(TERRACE_HABITAT_AREAS.get(z.habitatId) ?? []), a.meta.id]);

for (const k of [0, 7] as const)
  describe(`the Terrace Highlands at k = ${k}`, () => {
    const band = bandFor(k);
    const teams = new Map<TrainerId, NpcTeam>(TERRACE_TRAINERS.map((t) => [t.id, build(t, k)]));
    const ace = (id: string) => teams.get(id as TrainerId)?.kindrels[0]?.level ?? Number.NaN;

    it('builds every team from catalog forms, at the stage story position gives', () => {
      for (const t of TERRACE_TRAINERS) {
        const team = teams.get(t.id) as NpcTeam;
        // The members Normal fields (v0.76: Hard and Master members are tagged).
        const normal = { ...t, team: { ...t.team, members: teamOnDifficulty(t, 'normal') } };
        expect(team.kindrels.length, t.id).toBe(npcTeamSize(normal, { k, difficulty: 'normal' }));
        for (const [i, kin] of team.kindrels.entries()) {
          expect(CATALOG_FORMS.has(kin.formId), `${t.id}: ${kin.formId}`).toBe(true);
          const m = t.team.members.find((x) => familyForms(x.familyId).some((f) => f.id === kin.formId));
          if (!m) throw new Error(`member ${i}`);
          const forms = familyForms(m.familyId);
          const stage = npcStage(Math.max(...forms.map((f) => f.stage)), t.storyPos, t.role, 0);
          const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
          expect(CONTENT.forms.get(kin.formId)?.stage, `${t.id}: ${kin.formId}`).toBe(best);
        }
      }
    });

    it('keeps every level inside the band, with the ace at the trainer’s position', () => {
      for (const t of TERRACE_TRAINERS) {
        const team = teams.get(t.id) as NpcTeam;
        const lo = npcLevelAt(band, t.relLevel[0], t, { k, difficulty: 'normal' });
        const hi = npcLevelAt(band, t.relLevel[1], t, { k, difficulty: 'normal' });
        expect(ace(t.id), t.id).toBeGreaterThanOrEqual(lo);
        expect(ace(t.id), t.id).toBeLessThanOrEqual(hi);
        for (const kin of team.kindrels) {
          expect(kin.level, t.id).toBeGreaterThanOrEqual(band.lo);
          expect(kin.level, t.id).toBeLessThanOrEqual(band.hi);
          expect(kin.level, t.id).toBeLessThanOrEqual(ace(t.id));
        }
      }
    });

    it('rises along the story: areas, halls, then the High Council and the champion', () => {
      // The weakest trainer at each story stop is never weaker than the one before it.
      const stops = new Map<number, number[]>();
      for (const t of TERRACE_TRAINERS)
        if (t.role === 'route' || t.role.startsWith('faction')) {
          if (TERRACE_HALLS.some((h) => h.juniorTrainerIds.includes(t.id))) continue;
          stops.set(t.storyPos, [...(stops.get(t.storyPos) ?? []), ace(t.id)]);
        }
      const mins = [...stops].sort((a, b) => a[0] - b[0]).map(([, v]) => Math.min(...v));
      for (let i = 1; i < mins.length; i++)
        expect(mins[i], `stop ${i}`).toBeGreaterThanOrEqual(mins[i - 1] ?? 0);

      // Halls: each master above its juniors and above the previous master.
      let prev = 0;
      for (const id of TERRACE_HALL_IDS) {
        const h = TERRACE_HALLS.find((x) => x.id === id);
        if (!h) throw new Error(id);
        const m = ace(h.hallMasterId);
        expect(m, id).toBeGreaterThan(prev);
        for (const j of h.juniorTrainerIds) expect(ace(j), j).toBeLessThanOrEqual(m);
        prev = m;
      }
      // The championship tops the region, and the champion tops the council.
      const council = TERRACE_COUNCIL.map((t) => ace(t.id));
      for (let i = 1; i < council.length; i++) expect(council[i]).toBeGreaterThanOrEqual(council[i - 1] ?? 0);
      expect(Math.min(...council)).toBeGreaterThan(prev);
      // The champion (integrator ruling P6, provisional): at most 2 levels above band position 900.
      expect(ace(TERRACE_CHAMPION.id)).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS));
      expect(Math.min(...council)).toBeGreaterThan(0);
      // No placed trainer is weaker than the area's wild Kindrels at their lowest.
      for (const p of TERRACE_PLACEMENTS) {
        const w = wildWindow(p.areaId);
        if (w)
          expect(ace(p.trainerId), `${p.trainerId} in ${p.areaId}`).toBeGreaterThanOrEqual(
            levelAt(band, w[0]),
          );
      }
    });

    it('sets AI tier and kit from the completed-region count, with the class from kit 2', () => {
      for (const t of TERRACE_TRAINERS) {
        const team = teams.get(t.id) as NpcTeam;
        expect(team.aiTier, t.id).toBe(npcAiTierOf(t, { k, difficulty: 'normal' }));
        expect(team.kitTier, t.id).toBe(kitTierFor(t.role, k, 'normal'));
        expect(team.classId, t.id).toBe(team.kitTier >= KIT_UNLOCK.classPerks ? t.classId : undefined);
      }
      // The same trainer is more sophisticated in a later region, on every difficulty.
      for (const t of TERRACE_TRAINERS)
        for (const d of ['casual', 'normal', 'hard', 'master'] as const) {
          expect(kitTierFor(t.role, 7, d), t.id).toBeGreaterThan(kitTierFor(t.role, 0, d));
          expect(aiTierFor(t.role, 7, d), t.id).toBeGreaterThanOrEqual(aiTierFor(t.role, 0, d));
        }
      if (k === 0) {
        expect(teams.get('te-barley-gudrun' as TrainerId)?.kitTier).toBe(0);
        expect(teams.get('te-hall-stepvale-master' as TrainerId)?.aiTier).toBe(1); // the eased first leg (curve1)
        expect(teams.get(TERRACE_CHAMPION.id)?.aiTier).toBe(3);
      } else {
        expect(teams.get('te-barley-gudrun' as TrainerId)?.kitTier).toBe(7);
        expect(teams.get('te-hall-stepvale-master' as TrainerId)?.aiTier).toBe(4);
        expect(teams.get(TERRACE_CHAMPION.id)?.kitTier).toBe(9);
      }
    });

    it('rolls wild Kindrels inside the band, rising from the terraces to the glacier', () => {
      for (const h of TERRACE_HABITATS)
        for (const s of h.slots) {
          expect(levelAt(band, s.relLevel[0]), h.id).toBeGreaterThanOrEqual(band.lo);
          expect(levelAt(band, s.relLevel[1]), h.id).toBeLessThanOrEqual(band.hi);
        }
      const wildTop = Math.max(
        ...TERRACE_HABITATS.flatMap((h) => h.slots.map((s) => levelAt(band, s.relLevel[1]))),
      );
      const lastMaster = TERRACE_HALLS.at(-1)?.hallMasterId as TrainerId;
      expect(wildTop).toBeLessThan(ace(lastMaster));
      // On the outward road, each area's wild window tops the one before, in story order.
      const road = [
        'barley-terraces',
        'prayer-flag-ridge',
        'cloudwood',
        'icefall-pass',
        'cinder-gorge',
        'dustwind-plateau',
        'glacier-lake',
      ];
      const tops = road.map((a) => wildWindow(a)?.[1] ?? 0);
      for (let i = 1; i < tops.length; i++) expect(tops[i], road[i]).toBeGreaterThan(tops[i - 1] ?? 0);
      for (let i = 1; i < road.length; i++)
        expect(TERRACE_AREA_STORY[road[i] as keyof typeof TERRACE_AREA_STORY]).toBeGreaterThan(
          TERRACE_AREA_STORY[road[i - 1] as keyof typeof TERRACE_AREA_STORY],
        );
    });

    it('generates the 63 championship entrants from the region’s pool, and builds them from the catalog', () => {
      const regionFamilies = TERRACE_ROSTER_FAMILY_IDS.map((familyId) => ({
        familyId,
        types: [...new Set(familyForms(familyId).flatMap((f) => f.types))],
      }));
      const entrants = generateEntrants({
        regionId: 'terrace',
        band,
        k,
        saveSeed: SEED,
        regionFamilies,
        travelFamilies: [],
        rivals: [],
        returning: TERRACE_RETURNING.map((r) => ({
          trainer: TERRACE_TRAINERS_BY_ID.get(r.trainerId) as TrainerDef,
          ...(r.tier ? { tier: r.tier } : {}),
        })),
        names: TERRACE_ENTRANT_NAMES,
      });
      const typesOf = new Map(regionFamilies.map((f) => [f.familyId, f.types] as const));
      for (const r of TERRACE_RETURNING)
        for (const m of (TERRACE_TRAINERS_BY_ID.get(r.trainerId) as TrainerDef).team.members)
          typesOf.set(m.familyId, [...new Set(familyForms(m.familyId).flatMap((f) => f.types))]);
      expect(validateRoster(entrants, typesOf)).toEqual([]);
      for (const e of entrants) {
        if (e.source !== 'generated') continue;
        const team = buildNpcTeam(
          entrantTrainerDef(e, 'terrace'),
          { k, difficulty: 'normal', saveSeed: SEED },
          { db: CONTENT },
        );
        for (const kin of team.kindrels)
          expect(CATALOG_FORMS.has(kin.formId), `${e.id}: ${kin.formId}`).toBe(true);
        for (const kin of team.kindrels) expect(kin.level, e.id).toBeLessThanOrEqual(band.hi);
      }
    });
  });

describe('Terrace story walk', () => {
  it('meets the areas in story order along the links (each stop reachable from an earlier one)', () => {
    const order = Object.entries(TERRACE_AREA_STORY)
      .sort((a, b) => a[1] - b[1])
      .map(([id]) => id);
    const seen = new Set<string>(['stepvale']);
    for (const id of order.slice(1)) {
      const a = AREAS.get(id as AreaId);
      expect(a, id).toBeDefined();
      const neighbours = [
        ...(a?.warps.map((w) => w.to.areaId) ?? []),
        ...(a?.seams.map((s) => s.areaId) ?? []),
      ];
      expect(
        neighbours.some((n) => seen.has(n)),
        `${id} from ${[...seen].join(', ')}`,
      ).toBe(true);
      seen.add(id);
    }
  });
});
