/**
 * The campaign's hooks into the play loop (track I6). `../slice/play.ts` calls these two
 * functions and nothing else of the campaign, so the loop's own code stays the slice's (and
 * I7's story wiring stays in its own functions):
 *
 * - `campaignWorldInputs()`: every region's habitats, triggers, travel items, dig tables, and
 *   the region trainers laid over the areas;
 * - `registerCampaign(...)`: the script commands for halls, the travel desk and the
 *   championship.
 */
import type { ContentDb } from '../../contracts/content';
import type { AreaId, RegionId } from '../../contracts/ids';
import type { HabitatDef, RegionDef } from '../../contracts/world';
import type { TriggerDef } from '../../engine/script';
import type { CompiledArea } from '../../engine/world/format';
import type { DigTable } from '../../engine/world/traversal';
import type { SliceGame } from '../slice/game';
import { healerFor, SLICE_HEALERS } from '../slice/world';
import { championshipTriggers, registerChampionship } from './championship';
import type { CampaignDeps } from './deps';

export type { CampaignDeps } from './deps';

import { registerTrainers } from '../world/render/actors/stage';
import { trainerInfo } from '../world/render/actors/trainerIndex';
import { deskTriggers, registerDesk } from './desk';
import { crestName, hallDef, hallRefusal, hallsComplete, hallWonFlag } from './halls';
import { allHabitats, hallOfTrainer as hallOf, regionPack, regionPacks } from './regions';
import {
  aliasedTrainers,
  campaignSightTriggers,
  campaignTrainerTriggers,
  HALL_COMMAND,
  speakerOf,
} from './trainers';
import { allRegionTriggers, allTravelItems, digTableOf, withCampaignPlacements } from './world';

/** A trigger from any source; the script engine takes them as they are. */
type AnyTrigger = { id: string };
type Facing = 'up' | 'down' | 'left' | 'right';

export interface CampaignWorldInputs {
  habitats: readonly HabitatDef[];
  travelItems: RegionDef['travelItems'];
  /** Every region's own triggers and the region trainers' triggers. */
  triggers: readonly TriggerDef[];
  /** The hub's triggers with the campaign's travel desk in place of the slice's. */
  hubTriggers(hub: readonly AnyTrigger[]): TriggerDef[];
  areaSources<S extends { objects?: readonly unknown[] }>(sources: Map<string, S>): Map<string, S>;
  digTable(regionId: RegionId | string | undefined): DigTable;
  /** The region trainers' sight-line challenges, read from the compiled areas. */
  sightTriggers(lookup: (areaId: string) => CompiledArea | undefined): TriggerDef[];
}

/** The world inputs; `db` filters the wild tables to catalog forms. */
export function campaignWorldInputs(db?: Pick<ContentDb, 'forms'>): CampaignWorldInputs {
  return {
    habitats: allHabitats(db?.forms),
    travelItems: allTravelItems(),
    triggers: [
      ...allRegionTriggers(),
      ...campaignTrainerTriggers(),
      ...championshipTriggers(),
    ] as unknown as TriggerDef[],
    hubTriggers: (hub) => {
      const over = deskTriggers();
      const ids = new Set(over.map((t) => t.id));
      return [...hub.filter((t) => !ids.has(t.id)), ...over] as unknown as TriggerDef[];
    },
    areaSources: withCampaignPlacements,
    digTable: digTableOf,
    sightTriggers: (lookup) => campaignSightTriggers(lookup) as unknown as TriggerDef[],
  };
}

/** The region's display name. */
export function regionName(id: RegionId | string): string {
  return regionPack(id)?.def.name ?? String(id);
}

/** `campaign.hall { hall }`: a hall master's battle, in order, with the hall party. */
export function registerHallCommand(d: CampaignDeps): void {
  const { game: g, systems: s, ui } = d;
  s.scripts.registerCommand(HALL_COMMAND, async (c) => {
    const hall = hallDef(String(c.hall));
    if (!hall) return;
    const master = g.trainer(hall.hallMasterId);
    const speaker = speakerOf(master);
    const flags = g.flags.get();
    if (flags[hallWonFlag(hall.id)] === true) {
      await ui.say(speaker, ['You hold this hall’s crest. The next hall is waiting.']);
      return;
    }
    const refusal = hallRefusal(hall, flags, g.party(), regionName);
    if (refusal) {
      await ui.say(speaker, [refusal]);
      return;
    }
    await ui.say(speaker, master.intro);
    const r = await s.trainerBattle(hall.hallMasterId, 'hall', hall.format);
    if (r !== 'won') {
      await ui.say(speaker, ['Train and come back. The hall will be here.']);
      return;
    }
    s.scripts.setFlag(hallWonFlag(hall.id), true);
    await ui.say(speaker, master.defeat);
    await ui.say(undefined, [`You received the ${crestName(hall)}.`]);
    if (hallsComplete(g.flags.get(), hall.regionId)) {
      const venue = regionPack(hall.regionId)?.def.venueArea;
      await ui.say(undefined, [
        `Every hall of the ${regionName(hall.regionId)} is won. The regional championship${venue ? ' at the venue' : ''} is open to you.`,
      ]);
    }
    s.requestSave();
  });
}

/** Where a beaten player wakes: beside the respawn area's healer, else at its spawn. */
export function campaignWake(
  respawn: string,
  spawnOf: (areaId: string) => { x: number; y: number; facing: Facing } | undefined,
): { areaId: AreaId; x: number; y: number; facing: Facing } {
  const healer = SLICE_HEALERS.find((h) => h.areaId === respawn);
  if (healer) return { areaId: healer.areaId, ...healer.wake };
  const spawn = spawnOf(respawn);
  if (spawn) return { areaId: respawn as AreaId, ...spawn };
  const medic = healerFor(undefined);
  return { areaId: medic.areaId, ...medic.wake };
}

/**
 * On entering an area: a region's hub town becomes the respawn point (regions have no healers
 * placed yet; the slice's Stiltmoor healer keeps Tidewater's).
 */
export function campaignAreaEntered(g: SliceGame, areaId: string): void {
  if (SLICE_HEALERS.some((h) => h.areaId === areaId)) return; // its healer sets the respawn
  const w = g.world.get();
  const isHub = [...regionPacks().values()].some((p) => p.def.hubArea === areaId);
  if (isHub && w.respawn !== areaId) g.world.set({ ...w, respawn: areaId as AreaId });
}

/** Registers every campaign command on a fresh world systems instance. */
export function registerCampaign(d: CampaignDeps): void {
  // Trainers who are a person the world already placed are dressed as that trainer (C1's stage).
  registerTrainers(
    aliasedTrainers().map(({ def, npcId }) => ({ ...trainerInfo(def, hallOf(def.id)), id: npcId })),
  );
  registerHallCommand(d);
  registerDesk(d);
  registerChampionship(d);
}
