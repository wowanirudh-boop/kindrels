/**
 * The region loader (track I6): every region's pack is read from content, every placed
 * trainer resolves and builds a team, every wild slot is a catalog form, and every hall's
 * trainers are placed in its hall building.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { bandFor } from '../../../src/contracts/bands';
import { REGION_IDS, type RegionId } from '../../../src/contracts/ids';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { allHabitats, hallOfTrainer, regionPack, regionPacks } from '../../../src/game/campaign/regions';
import {
  campaignPlacements,
  campaignTrainerTriggers,
  npcOf,
  placedTrainers,
} from '../../../src/game/campaign/trainers';
import { withCampaignPlacements } from '../../../src/game/campaign/world';
import { sliceDb } from '../../../src/game/slice/catalog';
import { contentAreaSources } from '../../../src/game/world/areas';

describe('region packs', () => {
  it('loads all eight regions with a hub, a venue and habitats', () => {
    const packs = regionPacks();
    expect([...packs.keys()]).toEqual([...REGION_IDS]);
    const areas = contentAreaSources();
    for (const p of packs.values()) {
      expect(areas.has(p.def.hubArea), `${p.id} hub ${p.def.hubArea}`).toBe(true);
      expect(areas.has(p.def.venueArea), `${p.id} venue ${p.def.venueArea}`).toBe(true);
      expect(p.habitats.length, `${p.id} habitats`).toBeGreaterThan(0);
      expect(p.habitats.every((h) => h.regionId === p.id)).toBe(true);
    }
  });

  it('spawns only catalog forms, and every region with catalog wild tables keeps them', () => {
    const db = sliceDb();
    const live = allHabitats(db.forms);
    expect(live.every((h) => h.slots.length > 0 && h.slots.every((s) => db.forms.has(s.formId)))).toBe(true);
    // Iron Capital's tables still name stand-in forms until its T24 binding merges.
    const bound = REGION_IDS.filter((r) =>
      allHabitats().some((h) => h.regionId === r && h.slots.some((s) => db.forms.has(s.formId))),
    );
    for (const r of bound)
      expect(
        live.some((h) => h.regionId === r),
        r,
      ).toBe(true);
    expect(bound.length).toBeGreaterThanOrEqual(7);
  });

  it('places every placed trainer on a real area, once, with a trigger', () => {
    const areas = contentAreaSources();
    const placed = placedTrainers();
    for (const t of placed) expect(areas.has(t.placement.areaId), t.placement.areaId).toBe(true);
    const ids = placed.map((t) => t.def.id);
    expect(new Set(ids).size).toBe(ids.length);
    const triggers = campaignTrainerTriggers();
    const objectIds = placed.map((t) => npcOf(t.def.id, t.placement));
    expect(triggers.map((t) => t.target).sort()).toEqual([...objectIds].sort());
    // Trainers who are a person the world placed (`npcId`) get no NPC of their own.
    const tiled = placed.filter((t) => t.placement.x !== undefined && !t.placement.npcId);
    expect([...campaignPlacements().values()].flat().length).toBe(tiled.length);
    // Trainers placed by area only (the Fjord Isles) get a free tile when laid over the areas.
    const laid = withCampaignPlacements(areas);
    for (const t of placed)
      expect(
        (laid.get(t.placement.areaId)?.objects ?? []).some(
          (o) => (o as { id?: string }).id === npcOf(t.def.id, t.placement),
        ),
      ).toBe(true);
  });

  it('builds a team for every region trainer at k = 0 and k = 7', () => {
    const db = sliceDb();
    for (const p of regionPacks().values())
      for (const def of p.trainers)
        for (const k of [0, 7]) {
          const team = buildNpcTeam(def, { k, difficulty: 'normal', saveSeed: 1, band: bandFor(k) }, { db });
          expect(team.kindrels.length, `${def.id} k=${k}`).toBeGreaterThan(0);
        }
  });

  it('places each hall’s master and hall trainers in the hall building', () => {
    for (const p of regionPacks().values()) {
      expect(p.halls.map((h) => h.id)).toEqual(
        p.def.hallIds.filter((id) => p.halls.some((h) => h.id === id)),
      );
      for (const h of p.halls) {
        for (const id of [h.hallMasterId, ...h.juniorTrainerIds]) {
          expect(hallOfTrainer(id)?.id).toBe(h.id);
          const at = p.placements.find((x) => x.trainerId === id);
          expect(at?.areaId, `${id} placed`).toBe(h.areaId);
        }
      }
    }
  });

  it('every region has its T24 data: halls in order, placed trainers, High Council, champion', () => {
    const db = sliceDb();
    for (const id of REGION_IDS) {
      const p = regionPack(id as RegionId);
      expect(p, id).toBeDefined();
      if (!p) continue;
      expect(p.halls.length, `${id} halls`).toBeGreaterThan(0);
      expect(p.def.hallIds.length, `${id} hall order`).toBe(p.halls.length);
      expect(p.placements.length, `${id} placements`).toBeGreaterThan(0);
      expect(p.councilIds.length, `${id} council`).toBeGreaterThan(0);
      for (const c of p.councilIds) expect(p.trainers.find((t) => t.id === c)?.role).toBe('councillor');
      expect(p.trainers.find((t) => t.id === p.championId)?.role, `${id} champion`).toBe('champion');
      expect(p.rosterFamilies?.(db).length ?? 0, `${id} roster families`).toBeGreaterThan(0);
      expect(p.entrantNames.length, `${id} names`).toBeGreaterThan(0);
    }
    expect(CONTENT.forms.size).toBeGreaterThan(0);
  });
});
