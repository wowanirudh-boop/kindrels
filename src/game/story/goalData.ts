/**
 * The goal line's data from the game (track STORY1): region names and venues from the region
 * packs, halls in story order with their crests, the campus gate names and the regions' story
 * objectives. `./goal.ts` stays pure; this file binds it to the content.
 */
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { HUB_GATE_NAMES, HUB_GATE_WHERE, HUB_SPOTS } from '../../../content/hub/world/scripts';
import type { RegionId } from '../../contracts/ids';
import type { CompiledArea } from '../../engine/world/format';
import { hallDef, hallWonFlag } from '../campaign/halls';
import { regionPack } from '../campaign/regions';
import { npcOf, placedTrainers, speakerOf } from '../campaign/trainers';
import type { SliceGame } from '../slice/game';
import { regionStory } from './data';
import { currentGoal, type Goal, type GoalData } from './goal';

/**
 * The goal data, with area names from `areaName` (the world's compiled areas) and, when `area`
 * is given, where each hall's master stands in them (track FIX3a).
 */
export function gameGoalData(
  areaName: (id: string) => string | undefined,
  area?: (id: string) => CompiledArea | undefined,
  hallReadiness?: (hallId: string) => string | undefined,
): GoalData {
  return {
    ...(hallReadiness ? { hallReadiness } : {}),
    regionName: (id) => regionPack(id)?.def.name ?? id,
    gateTo: (id) => HUB_GATE_NAMES[id],
    gateWhere: (id) => HUB_GATE_WHERE[id],
    gateSpot: (id) => {
      const gate = CAMPUS.gates?.find((x) => x.leadsTo === id);
      return gate ? { areaId: 'campus', x: gate.x, y: gate.y } : undefined;
    },
    spot: (name) => ({ areaId: 'campus', ...HUB_SPOTS[name] }),
    areaName,
    halls: (id, flags) =>
      (regionPack(id)?.def.hallIds ?? []).map((h) => ({
        id: String(h),
        areaId: String(hallDef(h)?.areaId ?? h),
        won: flags[hallWonFlag(h)] === true,
      })),
    hallSpot: (hallId) => {
      const hall = hallDef(hallId);
      if (!hall) return undefined;
      const areaId = String(hall.areaId);
      const placed = placedTrainers().find((t) => t.def.id === hall.hallMasterId);
      const npc = placed ? npcOf(String(placed.def.id), placed.placement) : String(hall.hallMasterId);
      const o = area?.(areaId)?.objects.find((x) => x.kind === 'npc' && x.id === npc);
      if (!o) return { areaId };
      return { areaId, x: o.x, y: o.y, ...(placed ? { label: speakerOf(placed.def) } : {}) };
    },
    venue: (id) => regionPack(id)?.def.venueArea,
    objectives: (id) => regionStory(id)?.objectives ?? [],
    sideQuests: (id) => regionPack(id)?.quests ?? [],
  };
}

/** The goal for the game as it stands, with the player in `here`. */
export function gameGoal(
  g: SliceGame,
  data: GoalData,
  here: RegionId | 'hub' | undefined,
  areaId?: string,
): Goal {
  return currentGoal(
    {
      flags: g.flags.get(),
      world: g.world.get(),
      hasPartner: g.hasStarter(),
      here,
      ...(areaId !== undefined ? { areaId } : {}),
    },
    data,
  );
}
