/**
 * The Iron Capital walk (track T24): every trainer battle of the region in story order, built
 * by the trainer engine at k = 0 and k = 7 (and k = 6, the first visit in the advanced order),
 * with every Kindrel's level checked against the band, each ace against its band position,
 * the halls climbing, and no hall master weaker than a trainer met before them. The wild
 * tables roll inside the band too.
 */

import { describe, expect, it } from 'vitest';
import { IRON_CAPITAL_HABITATS } from '../../../../content/regions/iron-capital/habitats/habitats';
import {
  fieldedOn,
  IRON_CAPITAL_CHAMPION,
  IRON_CAPITAL_COUNCIL_TRAINERS,
  IRON_CAPITAL_FACTION_BATTLES,
  IRON_CAPITAL_HALL_DEFS,
  IRON_CAPITAL_TRAINERS,
} from '../../../../content/regions/iron-capital/trainers';
import { bandFor, levelAt, rollLevel } from '../../../../src/contracts/bands';
import type { TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { REGIONAL_CHAMPION_BAND_POS } from '../../../../src/engine/competition';
import { createRng } from '../../../../src/engine/rng';
import { buildNpcTeam, npcLevelAt } from '../../../../src/engine/trainers';
import { DB } from './fixtures';

const byId = new Map<TrainerId, TrainerDef>(IRON_CAPITAL_TRAINERS.map((t) => [t.id, t]));
const biasOf = new Map<TrainerId, number>();
for (const b of IRON_CAPITAL_FACTION_BATTLES) for (const id of b.trainerIds) biasOf.set(id, b.stageBias);

/**
 * Every trainer a Normal walk meets, in the order a first walk meets them (story position, then
 * band position), each as Normal fields it (v0.76: Hard- and Master-only trainers and members
 * are left out, as the builder will once it reads `difficulties`).
 */
const ON_NORMAL = IRON_CAPITAL_TRAINERS.filter(
  (t) => !t.difficulties || t.difficulties.includes('normal'),
).map((t) => fieldedOn(t, 'normal'));
const WALK = [...ON_NORMAL].sort(
  (a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0] || (a.id < b.id ? -1 : 1),
);

interface Fought {
  trainer: TrainerDef;
  levels: number[];
  ace: number;
}

function walk(k: number, seed: number): Fought[] {
  return WALK.map((t) => {
    const team = buildNpcTeam(
      t,
      { k, difficulty: 'normal', saveSeed: seed, stageBias: biasOf.get(t.id) ?? 0 },
      { db: DB },
    );
    const levels = team.kindrels.map((x) => x.level);
    return { trainer: t, levels, ace: Math.max(...levels) };
  });
}

describe('walking the Iron Capital', () => {
  for (const k of [0, 6, 7])
    for (const seed of [1, 2024])
      it(`keeps every battle inside the band at k = ${k} (seed ${seed})`, () => {
        const band = bandFor(k);
        const fought = walk(k, seed);
        expect(fought).toHaveLength(ON_NORMAL.length);
        for (const f of fought) {
          const [p0, p1] = f.trainer.relLevel;
          for (const l of f.levels) {
            expect(l, f.trainer.id).toBeGreaterThanOrEqual(band.lo);
            expect(l, f.trainer.id).toBeLessThanOrEqual(band.hi);
          }
          expect(f.ace, `${f.trainer.id} ace`).toBeGreaterThanOrEqual(
            npcLevelAt(band, p0, f.trainer, { k, difficulty: 'normal' }),
          );
          expect(f.ace, `${f.trainer.id} ace`).toBeLessThanOrEqual(
            npcLevelAt(band, p1, f.trainer, { k, difficulty: 'normal' }),
          );
        }

        // The halls climb, and no master is weaker than anyone met before their hall.
        let prev = 0;
        for (const h of IRON_CAPITAL_HALL_DEFS) {
          const master = fought.find((f) => f.trainer.id === h.hallMasterId) as Fought;
          expect(master.ace, h.id).toBeGreaterThanOrEqual(prev);
          prev = master.ace;
          const before = fought.filter(
            (f) => f.trainer.storyPos < h.storyPos && f.trainer.role !== 'hallMaster',
          );
          for (const f of before)
            expect(master.ace, `${h.id} vs ${f.trainer.id}`).toBeGreaterThanOrEqual(f.ace);
          for (const j of h.juniorTrainerIds) {
            const jr = fought.find((f) => f.trainer.id === j) as Fought;
            expect(jr.ace, j).toBeLessThanOrEqual(master.ace);
          }
        }

        // The High Council climbs; the champion's ace sits at most 2 levels above band position 900
        // (integrator ruling P6, provisional), so the council now out-levels it.
        const council = IRON_CAPITAL_COUNCIL_TRAINERS.map(
          (t) => (fought.find((f) => f.trainer.id === t.id) as Fought).ace,
        );
        expect(council).toEqual([...council].sort((a, b) => a - b));
        const champ = fought.find((f) => f.trainer.id === IRON_CAPITAL_CHAMPION.id) as Fought;
        expect(champ.ace).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS));
        expect(champ.ace - levelAt(band, 900)).toBeLessThanOrEqual(2);
      });

  it('reaches the advanced levels at the first visit (k = 6): first route near 255, champion 320', () => {
    const fought = walk(6, 5);
    const first = fought[0] as Fought;
    expect(first.ace).toBeGreaterThanOrEqual(255);
    expect(first.ace).toBeLessThan(270);
    expect(fought.find((f) => f.trainer.id === IRON_CAPITAL_CHAMPION.id)?.ace).toBe(320);
  });

  it('builds the same teams for the same save seed', () => {
    const a = walk(7, 9).map((f) => f.levels);
    const b = walk(7, 9).map((f) => f.levels);
    expect(a).toEqual(b);
    expect(byId.size).toBe(IRON_CAPITAL_TRAINERS.length);
  });

  for (const k of [0, 7])
    it(`rolls every wild slot inside the band at k = ${k}`, () => {
      const band = bandFor(k);
      const rng = createRng(31);
      for (const h of IRON_CAPITAL_HABITATS)
        for (const s of h.slots)
          for (let i = 0; i < 20; i++) {
            const l = rollLevel(band, s.relLevel, rng);
            expect(l, `${h.id} ${s.formId}`).toBeGreaterThanOrEqual(
              Math.max(band.lo, levelAt(band, s.relLevel[0])),
            );
            expect(l, `${h.id} ${s.formId}`).toBeLessThanOrEqual(levelAt(band, s.relLevel[1]));
          }
    });
});
