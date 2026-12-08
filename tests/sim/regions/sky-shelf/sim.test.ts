/**
 * A walk through Sky Shelf in story order (track T24): every placed trainer, every hall, the
 * High Council and the champion are built at k = 0 and k = 7 (the brief's two ends; Sky Shelf is
 * advanced, so play enters it at k = 5–7, also walked), and the levels are checked against the
 * band: aces where their band position puts them, halls climbing, nobody before a hall out-
 * levelling its master, and the champion at the top.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { SKY_SHELF_HABITATS } from '../../../../content/regions/sky-shelf/habitats/sky-shelf';
import {
  SKY_SHELF_CHAMPION,
  SKY_SHELF_COUNCIL,
  SKY_SHELF_DOCTRINES,
  SKY_SHELF_FACTION_TRAINERS,
  SKY_SHELF_HALLS,
  SKY_SHELF_TRAINER_PLACEMENTS,
  SKY_SHELF_TRAINERS,
} from '../../../../content/regions/sky-shelf/trainers';
import { bandFor, levelAt } from '../../../../src/contracts/bands';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { REGIONAL_CHAMPION_BAND_POS } from '../../../../src/engine/competition';
import { doctrineCtx } from '../../../../src/engine/halls';
import { kitTierFor } from '../../../../src/engine/scaling';
import { buildNpcTeam, npcAiTierOf, npcLevelAt, type ScalingCtx } from '../../../../src/engine/trainers';

const BY_ID = new Map<string, TrainerDef>(SKY_SHELF_TRAINERS.map((t) => [t.id, t]));
const FACTION = new Map(SKY_SHELF_FACTION_TRAINERS.map((t) => [t.id as string, t.factionId as string]));

function build(t: TrainerDef, k: number, saveSeed: number) {
  const base: ScalingCtx = { k, difficulty: 'normal', saveSeed };
  const f = FACTION.get(t.id) as keyof typeof SKY_SHELF_DOCTRINES | undefined;
  return buildNpcTeam(t, f ? doctrineCtx(base, SKY_SHELF_DOCTRINES[f]) : base, { db: CONTENT });
}
const ace = (t: TrainerDef, k: number, seed: number) =>
  Math.max(...build(t, k, seed).kindrels.map((x) => x.level));

/** The placed trainers in story order, then the High Council and the champion. */
const WALK: readonly TrainerDef[] = [
  ...SKY_SHELF_TRAINER_PLACEMENTS.map((p) => BY_ID.get(p.trainerId) as TrainerDef).sort(
    (a, b) => a.storyPos - b.storyPos || a.relLevel[0] - b.relLevel[0],
  ),
  ...SKY_SHELF_COUNCIL,
  SKY_SHELF_CHAMPION,
];
const SEEDS = [1, 7, 20261207];

for (const k of [0, 5, 7])
  describe(`Sky Shelf walked at k = ${k}`, () => {
    const band = bandFor(k);

    it('keeps every Kindrel inside the band, aces where their band position puts them', () => {
      for (const t of WALK)
        for (const seed of SEEDS) {
          const team = build(t, k, seed);
          for (const kin of team.kindrels) {
            expect(kin.level, t.id).toBeGreaterThanOrEqual(band.lo);
            expect(kin.level, t.id).toBeLessThanOrEqual(band.hi);
          }
          const a = Math.max(...team.kindrels.map((x) => x.level));
          expect(a, t.id).toBeGreaterThanOrEqual(
            npcLevelAt(band, t.relLevel[0], t, { k, difficulty: 'normal' }),
          );
          expect(a, t.id).toBeLessThanOrEqual(
            npcLevelAt(band, t.relLevel[1], t, { k, difficulty: 'normal' }),
          );
          expect(team.aiTier).toBe(npcAiTierOf(t, { k, difficulty: 'normal' }));
          expect(team.kitTier).toBe(kitTierFor(t.role, k, 'normal'));
        }
    });

    it('climbs hall by hall; no trainer met before a hall out-levels its master', () => {
      const masters = SKY_SHELF_HALLS.map((h) => BY_ID.get(h.hallMasterId) as TrainerDef);
      for (const seed of SEEDS) {
        const aces = masters.map((m) => ace(m, k, seed));
        for (let i = 1; i < aces.length; i++)
          expect(aces[i] as number, `hall ${i + 1}`).toBeGreaterThanOrEqual(aces[i - 1] as number);
        masters.forEach((m, i) => {
          const before = WALK.filter((t) => t.role !== 'hallMaster' && t.storyPos < m.storyPos);
          for (const t of before)
            expect(levelAt(band, t.relLevel[1]), `${t.id} before ${m.id}`).toBeLessThanOrEqual(
              levelAt(band, m.relLevel[0]),
            );
          expect(aces[i]).toBeGreaterThanOrEqual(
            npcLevelAt(band, m.relLevel[0], m, { k, difficulty: 'normal' }),
          );
        });
      }
    });

    it('ends with the High Council above every hall and the champion at its ruled position', () => {
      const lastMaster = Math.max(...SKY_SHELF_HALLS.map((h) => levelAt(band, h.relLevel[1])));
      for (const seed of SEEDS) {
        const council = SKY_SHELF_COUNCIL.map((c) => ace(c, k, seed));
        for (const c of council) expect(c).toBeGreaterThanOrEqual(lastMaster);
        expect([...council].sort((a, b) => a - b)).toEqual(council);
        expect(ace(SKY_SHELF_CHAMPION, k, seed)).toBe(levelAt(band, REGIONAL_CHAMPION_BAND_POS)); // ruling P6 (T25c)
      }
    });

    it('keeps wild levels inside the band', () => {
      for (const h of SKY_SHELF_HABITATS)
        for (const s of h.slots) {
          expect(levelAt(band, s.relLevel[0])).toBeGreaterThanOrEqual(band.lo);
          expect(levelAt(band, s.relLevel[1])).toBeLessThanOrEqual(band.hi);
        }
    });
  });

describe('Sky Shelf sophistication by completed regions', () => {
  it('sends Expert-or-better masters and the champion with kit 9 at k = 7', () => {
    const champ = build(SKY_SHELF_CHAMPION, 7, 1);
    expect([champ.aiTier, champ.kitTier]).toEqual([4, 9]);
    for (const h of SKY_SHELF_HALLS) {
      const m = build(BY_ID.get(h.hallMasterId) as TrainerDef, 7, 1);
      expect([m.aiTier, m.kitTier]).toEqual([4, 9]);
      expect(m.classId).toBeDefined();
    }
    const route = build(BY_ID.get('sky-shelf-meadow-lark') as TrainerDef, 0, 1);
    expect([route.aiTier, route.kitTier]).toEqual([1, 0]);
  });
});
