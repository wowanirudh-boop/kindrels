/**
 * Early counters (track WD-COUNTERS; owner direction 2026-12-08): every region can be the
 * first one played, so each region's first leg is a starting area. For each of the three
 * starters, some wild species catchable before the region's first hall must hit that hall's
 * main type at least neutrally with a same-type damaging move it can use, and the first leg
 * must hold no species that walls a starter.
 *
 * Definitions (recorded in planning/decisions/wd-counters.md):
 * - First hall: the region's first hall in story order (`RegionDef.hallIds[0]`, the hall the
 *   region's guide and goal line point to first).
 * - Main type: the hall's `identity`; for a hall without one, the type most common among the
 *   first-stage forms of its trainers' team families (ties: the master's first member wins).
 * - Pre-hall slots: walking-habitat slots in areas reached on foot (no travel item) from the
 *   region's gate spawn, in a zone with a reached encounter tile, whose level placement starts
 *   at or below the first hall's (`slot.relLevel[0] <= hall.relLevel[0]`). Levels are read at
 *   k = 0 (a first region).
 * - Answer for a starter: a pre-hall slot, open in daytime clear weather at a share of at
 *   least `MIN_SHARE`, whose form has a damaging move of one of its own types, usable by its
 *   anatomy and learned by the slot's top level + 2 (and by the hall level), that hits the
 *   main type at 1× or better; and the starter can hurt that form (a damaging move it knows at
 *   `STARTER_LEVEL` that hits it at 1× or better), so it can be weakened and caught.
 * - Wall: a pre-hall slot against which every damaging move the starter knows at
 *   `STARTER_LEVEL` hits at ½× or less. A bad wall also hits the starter at 2× or more with a
 *   same-type damaging move it knows at the slot's top level. No bad wall may reach
 *   `MIN_SHARE` of its habitat, and one habitat's bad walls together stay under `MAX_WALL_TOTAL`.
 *
 * Starters: `earlyCounterReports()` checks the three global starters (`STARTER_FORMS` at
 * `STARTER_LEVEL`) in every region; `regionalEarlyCounterReports()` checks each region's own starters
 * from `content/regions/<r>/starters.ts` at its level (owner direction v0.63, track STARTERS-DATA).
 */
import { CONTENT } from '../../content';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type { FormDef } from '../../src/contracts/form';
import type { AreaId, FormId, MoveId, RegionId, TypeId } from '../../src/contracts/ids';
import type { HabitatSlot } from '../../src/contracts/world';
import { effectiveness } from '../../src/engine/battle/types/effectiveness';
import { canUseMove } from '../../src/engine/progression/kindrel/create';
import { slotOdds, stepRolls } from '../../src/engine/world/encounters/encounter';
import { floodFill } from '../../src/engine/world/validate/reach';
import { regionPacks } from '../../src/game/campaign/regions';
import { STARTER_FORMS, STARTER_LEVEL } from '../../src/game/slice/game';
import { allAreas } from '../sim/world/allAreas';
import { REGION_STARTERS } from './regionStarterData';

/** The least share of encounters an answer must have in its habitat (daytime, clear weather). */
export const MIN_SHARE = 0.15;
/** Levels past the slot's top level within which the answer's move must be learned. */
export const LEARN_SLACK = 2;
/** The most a first-leg habitat's bad walls for one starter may add up to (daytime, clear). */
export const MAX_WALL_TOTAL = 0.3;

export interface EarlySlot {
  areaId: AreaId;
  habitatId: string;
  formId: FormId;
  types: readonly TypeId[];
  weight: number;
  share: number;
  levels: readonly [number, number];
}

export interface Answer extends EarlySlot {
  moveId: MoveId;
  moveType: TypeId;
  learnLevel: number;
  /** The move's multiplier against the hall's main type. */
  mult: number;
}

export interface StarterReport {
  starter: FormId;
  /** Every qualifying answer, best first (multiplier, then share). */
  answers: Answer[];
  /** Pre-hall slots the starter cannot hurt at 1× (best multiplier ½× or less). */
  walls: EarlySlot[];
  /**
   * Bad walls: walls that also hit the starter at 2× or more with a same-type damaging move
   * they know at the slot's top level (they resist everything and threaten).
   */
  badWalls: (EarlySlot & { moveId: MoveId })[];
}

export interface RegionReport {
  regionId: RegionId;
  /** The starters checked here, in order, and the level they are checked at. */
  starterForms: readonly FormId[];
  starterLevel: number;
  hallId: string;
  hallArea: string;
  mainType: TypeId;
  hallLevels: readonly [number, number];
  areas: AreaId[];
  slots: EarlySlot[];
  starters: StarterReport[];
}

const form = (id: string): FormDef => {
  const f = CONTENT.forms.get(id as FormId);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
};

/** Damaging moves a form knows at `level` and can use. */
export function damagingMoves(f: FormDef, level: number): { moveId: MoveId; type: TypeId; level: number }[] {
  const learned = new Map<string, number>();
  for (const e of [...f.learnset].sort((a, b) => a.level - b.level))
    if (e.level <= level && !learned.has(e.moveId)) learned.set(e.moveId, e.level);
  const out: { moveId: MoveId; type: TypeId; level: number }[] = [];
  for (const [id, lv] of learned) {
    const m = CONTENT.moves.get(id as MoveId);
    if (!m || m.category === 'status' || !(m.power > 0) || !canUseMove(f, m)) continue;
    out.push({ moveId: id as MoveId, type: m.type, level: lv });
  }
  return out;
}

/** The best multiplier of the starter's moves at `level` against these types. */
export function starterBest(starter: FormId, types: readonly TypeId[], level = STARTER_LEVEL): number {
  const moves = damagingMoves(form(starter), level);
  return Math.max(0, ...moves.map((m) => effectiveness(CONTENT.typeChart, m.type, types)));
}

function mainTypeOf(regionId: RegionId, hallId: string): TypeId {
  const pack = regionPacks().get(regionId);
  const hall = pack?.halls.find((h) => h.id === hallId);
  if (!pack || !hall) throw new Error(`no hall ${hallId}`);
  if (hall.identity) return hall.identity;
  const counts = new Map<TypeId, number>();
  const order: TypeId[] = [];
  for (const tid of [hall.hallMasterId, ...hall.juniorTrainerIds]) {
    const t = pack.trainers.find((x) => x.id === tid) as unknown as
      | { team?: { members?: { familyId: string }[] } }
      | undefined;
    for (const m of t?.team?.members ?? []) {
      const fam = CONTENT.families.get(m.familyId as never);
      if (!fam) continue;
      for (const ty of form(fam.root).types) {
        if (!counts.has(ty)) order.push(ty);
        counts.set(ty, (counts.get(ty) ?? 0) + 1);
      }
    }
  }
  let best = order[0];
  for (const ty of order) if ((counts.get(ty) ?? 0) > (counts.get(best as TypeId) ?? 0)) best = ty;
  if (!best) throw new Error(`hall ${hallId} has no identity and no team types`);
  return best;
}

/** The starters to check in one region, and their level. */
export type StarterSet = (regionId: RegionId) => { forms: readonly FormId[]; level: number };

const GLOBAL_STARTERS: StarterSet = () => ({ forms: STARTER_FORMS, level: STARTER_LEVEL });

const REGIONAL_STARTERS: StarterSet = (regionId) => {
  const s = REGION_STARTERS.get(regionId);
  if (!s) throw new Error(`${regionId}: no content/regions/${regionId}/starters.ts`);
  return { forms: s.choices, level: s.level };
};

let cache: RegionReport[] | undefined;
let regionalCache: RegionReport[] | undefined;

/** The early-counter report for every region with the global starters, in the canonical region order. */
export function earlyCounterReports(): RegionReport[] {
  cache ??= buildReports(GLOBAL_STARTERS);
  return cache;
}

/** The early-counter report for every region with that region's own starters. */
export function regionalEarlyCounterReports(): RegionReport[] {
  regionalCache ??= buildReports(REGIONAL_STARTERS);
  return regionalCache;
}

/** The early-counter report for every region with any starter set (uncached). */
export function buildReports(startersOf: StarterSet): RegionReport[] {
  const areas = allAreas();
  const band = bandFor(0);
  const out: RegionReport[] = [];
  for (const pack of regionPacks().values()) {
    const hallId = pack.def.hallIds[0];
    const hall = pack.halls.find((h) => h.id === hallId);
    if (!hallId || !hall) throw new Error(`${pack.id}: no first hall`);
    const mainType = mainTypeOf(pack.id, hallId);
    const hallLevels = [levelAt(band, hall.relLevel[0]), levelAt(band, hall.relLevel[1])] as const;
    const hub = areas.get(pack.def.hubArea);
    if (!hub) throw new Error(`${pack.id}: hub area ${pack.def.hubArea} not compiled`);
    const reached = floodFill(
      { areaId: hub.meta.id, x: hub.spawn.x, y: hub.spawn.y },
      areas,
      new Set(),
      (a) => a.meta.regionId === pack.id,
    );
    const habitats = new Map(pack.habitats.map((h) => [h.id as string, h]));
    const slots: EarlySlot[] = [];
    const usedAreas = new Set<AreaId>();
    for (const [areaId, tiles] of reached) {
      const area = areas.get(areaId);
      if (!area) continue;
      const seen = new Set<string>();
      for (const zone of area.habitats) {
        const hab = habitats.get(zone.habitatId);
        if (hab?.method !== 'walk' || seen.has(hab.id)) continue;
        const [zx, zy, zw, zh] = zone.rect;
        let hit = false;
        for (let y = zy; y < zy + zh && !hit; y++)
          for (let x = zx; x < zx + zw && !hit; x++)
            if (tiles.has(y * area.width + x) && stepRolls(area, x, y, 'walk')) hit = true;
        if (!hit) continue;
        seen.add(hab.id);
        const odds = new Map<HabitatSlot, number>(
          slotOdds(hab.slots, 'day', 'clear').map((o) => [o.slot, o.p]),
        );
        for (const s of hab.slots) {
          if (s.relLevel[0] + s.relLevel[1] > 2 * hall.relLevel[0]) continue;
          usedAreas.add(areaId);
          slots.push({
            areaId,
            habitatId: hab.id,
            formId: s.formId,
            types: form(s.formId).types,
            weight: s.weight,
            share: odds.get(s) ?? 0,
            levels: [levelAt(band, s.relLevel[0]), levelAt(band, s.relLevel[1])],
          });
        }
      }
    }
    const { forms: starterForms, level: starterLevel } = startersOf(pack.id);
    const starters: StarterReport[] = starterForms.map((starter) => {
      const answers: Answer[] = [];
      const walls: EarlySlot[] = [];
      const badWalls: StarterReport['badWalls'] = [];
      const starterTypes = form(starter).types;
      for (const s of slots) {
        const canHurt = starterBest(starter, s.types, starterLevel);
        if (canHurt <= 0.5) {
          walls.push(s);
          const f = form(s.formId);
          const threat = damagingMoves(f, s.levels[1]).find(
            (m) => f.types.includes(m.type) && effectiveness(CONTENT.typeChart, m.type, starterTypes) >= 2,
          );
          if (threat) badWalls.push({ ...s, moveId: threat.moveId });
        }
        if (canHurt < 1 || s.share < MIN_SHARE) continue;
        const f = form(s.formId);
        const upTo = Math.min(s.levels[1] + LEARN_SLACK, hallLevels[0]);
        let best: Answer | undefined;
        for (const m of damagingMoves(f, upTo)) {
          if (!f.types.includes(m.type)) continue;
          const mult = effectiveness(CONTENT.typeChart, m.type, [mainType]);
          if (mult < 1) continue;
          if (!best || mult > best.mult || (mult === best.mult && m.level < best.learnLevel))
            best = { ...s, moveId: m.moveId, moveType: m.type, learnLevel: m.level, mult };
        }
        if (best) answers.push(best);
      }
      answers.sort((a, b) => b.mult - a.mult || b.share - a.share);
      return { starter, answers, walls, badWalls };
    });
    out.push({
      regionId: pack.id,
      starterForms,
      starterLevel,
      hallId,
      hallArea: hall.areaId,
      mainType,
      hallLevels,
      areas: [...usedAreas],
      slots,
      starters,
    });
  }
  return out;
}
