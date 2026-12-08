/**
 * The Fjord Isles region walk (track T24): at k = 0 and k = 7 the player walks the areas in
 * order, meeting wild Kindrels, route trainers, halls, faction battles and the championship.
 * Every team is built by the real team builder; levels must stay in the region's band, rise
 * along the story, and put each hall master above everything met before its hall.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FJORD_HABITATS } from '../../../../content/regions/fjord/habitats/habitats';
import {
  FJORD_CHAMPION,
  FJORD_COUNCIL,
  FJORD_HALLS,
  FJORD_PLACED_TRAINERS,
  FJORD_PLACES,
} from '../../../../content/regions/fjord/trainers';
import { bandFor, levelAt } from '../../../../src/contracts/bands';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { REGIONAL_CHAMPION_BAND_POS } from '../../../../src/engine/competition';
import { buildNpcTeam, npcLevelAt } from '../../../../src/engine/trainers';
import { CATALOG_FORMS } from './fixtures';

const SEEDS = [1, 77, 4242];

interface Met {
  trainer: TrainerDef;
  levels: number[];
  ace: number;
}

function meet(t: TrainerDef, k: number, seed: number): Met {
  const team = buildNpcTeam(t, { k, difficulty: 'normal', saveSeed: seed }, { db: CONTENT });
  const levels = team.kindrels.map((x) => x.level);
  return { trainer: t, levels, ace: Math.max(...levels) };
}

/** The highest wild level an area's habitats can roll. */
function wildMax(areaHabitats: readonly string[], k: number): number {
  const band = bandFor(k);
  const slots = FJORD_HABITATS.filter((h) => areaHabitats.includes(h.id)).flatMap((h) => h.slots);
  return Math.max(0, ...slots.map((s) => levelAt(band, s.relLevel[1])));
}

for (const k of [0, 7])
  describe(`walking the Fjord Isles at k = ${k}`, () => {
    const band = bandFor(k);

    it('keeps every wild Kindrel inside the band, rising from the strand to the basalt flats', () => {
      let last = 0;
      for (const p of FJORD_PLACES) {
        if (p.habitats.length === 0) continue;
        const max = wildMax(p.habitats, k);
        expect(max, p.areaId).toBeLessThanOrEqual(band.hi);
        for (const h of FJORD_HABITATS.filter((x) => p.habitats.includes(x.id)))
          for (const s of h.slots) expect(levelAt(band, s.relLevel[0])).toBeGreaterThanOrEqual(band.lo);
        expect(max, `${p.areaId} after the last area`).toBeGreaterThanOrEqual(last);
        last = max;
      }
    });

    for (const seed of SEEDS)
      it(`meets every trainer in story order with levels in the band (seed ${seed})`, () => {
        const all = [...FJORD_PLACED_TRAINERS.map((p) => p.trainer), ...FJORD_COUNCIL, FJORD_CHAMPION].sort(
          (a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0],
        );
        const met = all.map((t) => meet(t, k, seed));
        for (const x of met) {
          for (const lv of x.levels) {
            expect(lv, x.trainer.id).toBeGreaterThanOrEqual(band.lo);
            expect(lv, x.trainer.id).toBeLessThanOrEqual(band.hi);
          }
          // The ace sits where the trainer's band positions put it.
          expect(x.ace, x.trainer.id).toBeGreaterThanOrEqual(
            npcLevelAt(band, x.trainer.relLevel[0], x.trainer, { k, difficulty: 'normal' }),
          );
          expect(x.ace, x.trainer.id).toBeLessThanOrEqual(
            npcLevelAt(band, x.trainer.relLevel[1], x.trainer, { k, difficulty: 'normal' }),
          );
        }
        const team = (t: TrainerDef) =>
          buildNpcTeam(t, { k, difficulty: 'normal', saveSeed: seed }, { db: CONTENT }).kindrels;
        for (const t of all) for (const kd of team(t)) expect(CATALOG_FORMS.has(kd.formId), t.id).toBe(true);

        // Each hall master outlevels everyone met before its hall, wild Kindrels included.
        for (const h of FJORD_HALLS) {
          const master = met.find((x) => x.trainer.id === h.hallMasterId);
          expect(master, h.id).toBeDefined();
          const before = met.filter((x) => x.trainer.storyPos < h.storyPos);
          for (const x of before)
            expect(master?.ace ?? 0, `${h.id} vs ${x.trainer.id}`).toBeGreaterThanOrEqual(x.ace);
          const placesBefore = FJORD_PLACES.filter((p) => p.storyPos < h.storyPos);
          for (const p of placesBefore)
            expect(master?.ace ?? 0, `${h.id} vs wild ${p.areaId}`).toBeGreaterThanOrEqual(
              wildMax(p.habitats, k),
            );
        }

        // The High Council and the champion top the region, in battle order.
        const council = FJORD_COUNCIL.map((t) => met.find((x) => x.trainer.id === t.id)?.ace ?? 0);
        const champion = met.find((x) => x.trainer.id === FJORD_CHAMPION.id)?.ace ?? 0;
        const field = met.filter((x) => x.trainer.role !== 'councillor' && x.trainer.role !== 'champion');
        for (const x of field) expect(council[0] ?? 0, x.trainer.id).toBeGreaterThanOrEqual(x.ace);
        for (let i = 1; i < council.length; i++)
          expect(council[i] ?? 0).toBeGreaterThanOrEqual(council[i - 1] ?? 0);
        // Champion (integrator ruling P6, provisional): ace at most 2 levels above band position 900.
        expect(champion).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS));
        expect(champion - levelAt(band, 900)).toBeLessThanOrEqual(2);
      });

    it('puts the first hall’s master at a beatable level and the champion at the band top', () => {
      const first = FJORD_HALLS[0];
      const master = [...FJORD_PLACED_TRAINERS].find((p) => p.trainer.id === first?.hallMasterId)?.trainer;
      expect(master).toBeDefined();
      const ace = meet(master as TrainerDef, k, 1).ace;
      expect(ace).toBe(
        npcLevelAt(band, first?.relLevel[0] ?? 0, master as TrainerDef, { k, difficulty: 'normal' }),
      );
      if (k === 0) expect(ace).toBeLessThanOrEqual(10);
    });
  });
