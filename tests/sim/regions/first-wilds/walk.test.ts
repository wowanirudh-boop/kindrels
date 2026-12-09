/**
 * The First Wilds walk (track T24): every trainer's team built as its battle would build it,
 * at k = 0 (the region visited first) and k = 7 (its real place, the third advanced region),
 * on Normal. Checks the level band, the climb along the walk (wilds, then the route trainers
 * above them, hall by hall, then the High Council and the champion at the top), the stage from
 * story position, AI tier and kit by completed-region count, and that every fielded form is
 * a catalog form of the region.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FIRST_WILDS_HABITATS } from '../../../../content/regions/first-wilds/habitats/first-wilds';
import {
  DOMINION,
  DOMINION_DOCTRINE,
  FIRST_WILDS_CHAMPION,
  FIRST_WILDS_COUNCIL,
  FIRST_WILDS_HALLS,
  FIRST_WILDS_ROUTE_TRAINERS,
  FIRST_WILDS_TRAINER_SPOTS,
  FIRST_WILDS_TRAINERS,
} from '../../../../content/regions/first-wilds/trainers';
import { bandFor, levelAt } from '../../../../src/contracts/bands';
import type { AreaId } from '../../../../src/contracts/ids';
import type { NpcTeam } from '../../../../src/contracts/npcTeam';
import { type ScalingCtx, type TrainerDef, trainerOnDifficulty } from '../../../../src/contracts/trainer';
import { COUNCIL_BAND_POS, REGIONAL_CHAMPION_BAND_POS } from '../../../../src/engine/competition';
import { doctrineCtx } from '../../../../src/engine/halls';
import { kitTierFor, npcStage } from '../../../../src/engine/scaling';
import {
  buildNpcTeam,
  npcAiTierOf,
  npcLevelAt,
  npcTeamSize,
  trainerOnDifficultyTeam,
} from '../../../../src/engine/trainers';
import { CATALOG, compileAreas, form, stageCount } from './region';

const SEEDS = [1, 77];

function ctxFor(t: TrainerDef, k: number, saveSeed: number): ScalingCtx {
  const ctx: ScalingCtx = { k, difficulty: 'normal', saveSeed };
  return t.factionId === DOMINION ? doctrineCtx(ctx, DOMINION_DOCTRINE) : ctx;
}

function build(t: TrainerDef, k: number, saveSeed: number): NpcTeam {
  return buildNpcTeam(t, ctxFor(t, k, saveSeed), { db: CONTENT });
}

const ace = (team: NpcTeam) => Math.max(...team.kindrels.map((x) => x.level));

const AREAS = compileAreas();

/** The lowest wild level of an area, from the habitats its zones name. */
function wildFloor(areaId: string, k: number): number | undefined {
  const zones = new Set<string>(AREAS.get(areaId as AreaId)?.habitats.map((z) => z.habitatId) ?? []);
  const ps = FIRST_WILDS_HABITATS.filter((h) => zones.has(h.id)).flatMap((h) =>
    h.slots.map((s) => s.relLevel[0]),
  );
  return ps.length ? levelAt(bandFor(k), Math.min(...ps)) : undefined;
}

for (const k of [0, 7])
  describe(`the First Wilds walk at k = ${k}`, () => {
    const band = bandFor(k);

    it('builds every team inside the band, at its stage, tier and kit, from catalog forms', () => {
      for (const seed of SEEDS)
        for (const t of FIRST_WILDS_TRAINERS) {
          // v0.76: a Hard- or Master-only trainer does not exist on Normal, and a Normal team is
          // the members fielded there (Hard and Master alternates are listed beside their slots).
          if (!trainerOnDifficulty(t, 'normal')) continue;
          const team = build(t, k, seed);
          expect(team.kindrels).toHaveLength(
            npcTeamSize(trainerOnDifficultyTeam(t, 'normal'), { k, difficulty: 'normal' }),
          );
          expect(team.aiTier, t.id).toBe(npcAiTierOf(t, { k, difficulty: 'normal' }));
          expect(team.kitTier, t.id).toBe(kitTierFor(t.role, k, 'normal'));
          const bias = t.factionId === DOMINION ? DOMINION_DOCTRINE.stageBias : 0;
          for (const [i, x] of team.kindrels.entries()) {
            expect(x.level, `${t.id} #${i}`).toBeGreaterThanOrEqual(band.lo);
            expect(x.level, `${t.id} #${i}`).toBeLessThanOrEqual(band.hi);
            expect(CATALOG.has(x.formId), `${t.id}: ${x.formId}`).toBe(true);
            const f = form(x.formId);
            const want = npcStage(stageCount(f.familyId), t.storyPos, t.role, bias);
            expect(f.stage, `${t.id}: ${x.formId}`).toBe(want);
          }
          // The ace is the first member, at the trainer's band position.
          const [p0, p1] = t.relLevel;
          expect(ace(team), t.id).toBeGreaterThanOrEqual(
            npcLevelAt(band, p0, t, { k, difficulty: 'normal' }),
          );
          expect(ace(team), t.id).toBeLessThanOrEqual(npcLevelAt(band, p1, t, { k, difficulty: 'normal' }));
        }
    });

    it('puts route trainers at or above the wilds of their area', () => {
      for (const p of FIRST_WILDS_ROUTE_TRAINERS) {
        const floor = wildFloor(p.spot?.areaId as string, k);
        if (floor === undefined) continue;
        expect(levelAt(band, p.def.relLevel[0]), p.def.id).toBeGreaterThanOrEqual(floor);
      }
    });

    it('climbs hall by hall, each master above its own hall trainers', () => {
      let last = 0;
      for (const h of FIRST_WILDS_HALLS) {
        const master = Math.min(...SEEDS.map((s) => ace(build(h.master.def, k, s))));
        for (const j of h.juniors)
          for (const s of SEEDS) expect(ace(build(j.def, k, s)), j.def.id).toBeLessThanOrEqual(master);
        expect(master, h.def.id).toBeGreaterThanOrEqual(last);
        last = Math.max(...SEEDS.map((s) => ace(build(h.master.def, k, s))));
      }
    });

    it('tops the region with the High Council and then the champion', () => {
      const council = FIRST_WILDS_COUNCIL.map((c, i) => {
        expect(c.def.relLevel).toEqual([COUNCIL_BAND_POS[i], COUNCIL_BAND_POS[i]]);
        return ace(build(c.def, k, 1));
      });
      expect([...council].sort((a, b) => a - b)).toEqual(council);
      // Champion (integrator ruling P6, provisional): ace at most 2 levels above band position 900.
      expect(FIRST_WILDS_CHAMPION.def.relLevel).toEqual([
        REGIONAL_CHAMPION_BAND_POS,
        REGIONAL_CHAMPION_BAND_POS,
      ]);
      const champion = ace(build(FIRST_WILDS_CHAMPION.def, k, 1));
      expect(champion).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS));
      expect(champion - levelAt(band, 900)).toBeLessThanOrEqual(2);
      // Nobody else in the region reaches the High Council's first member.
      const placed = new Set(FIRST_WILDS_TRAINER_SPOTS.map((s) => s.trainerId));
      for (const t of FIRST_WILDS_TRAINERS.filter((x) => placed.has(x.id)))
        expect(ace(build(t, k, 1)), t.id).toBeLessThanOrEqual(council[0] as number);
    });
  });
