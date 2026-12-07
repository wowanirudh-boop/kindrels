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
import type { RegionId } from '../../contracts/ids';
import type { HabitatDef, RegionDef } from '../../contracts/world';
import type { TriggerDef } from '../../engine/script';
import type { DigTable } from '../../engine/world/traversal';
import type { SliceGame } from '../slice/game';
import type { WorldUi } from '../world/systems/ui';
import type { WorldHost, WorldSystems } from '../world/systems/WorldSystems';
import { crestName, hallDef, hallRefusal, hallsComplete, hallWonFlag } from './halls';
import { allHabitats, regionPack } from './regions';
import { campaignTrainerTriggers, HALL_COMMAND, speakerOf } from './trainers';
import { allRegionTriggers, allTravelItems, digTableOf, withCampaignPlacements } from './world';

/** A trigger from any source; the script engine takes them as they are. */
type AnyTrigger = { id: string };

export interface CampaignWorldInputs {
  habitats: readonly HabitatDef[];
  travelItems: RegionDef['travelItems'];
  /** Every region's own triggers and the region trainers' triggers. */
  triggers: readonly TriggerDef[];
  /** The hub's triggers with the campaign's travel desk in place of the slice's. */
  hubTriggers(hub: readonly AnyTrigger[]): TriggerDef[];
  areaSources<S extends { objects?: readonly unknown[] }>(sources: Map<string, S>): Map<string, S>;
  digTable(regionId: RegionId | string | undefined): DigTable;
}

/** Hooks other campaign parts add (the travel desk and the championship register here). */
export interface CampaignHookSet {
  /** Replaces hub triggers by id (the travel desk). */
  hubTriggerOverrides: (() => AnyTrigger[])[];
  /** Extra triggers (e.g. the championship registrar). */
  triggers: (() => AnyTrigger[])[];
  /** Extra command registrations. */
  register: ((d: CampaignDeps) => void)[];
}

export const CAMPAIGN_HOOKS: CampaignHookSet = { hubTriggerOverrides: [], triggers: [], register: [] };

export function campaignWorldInputs(): CampaignWorldInputs {
  return {
    habitats: allHabitats(),
    travelItems: allTravelItems(),
    triggers: [
      ...allRegionTriggers(),
      ...campaignTrainerTriggers(),
      ...CAMPAIGN_HOOKS.triggers.flatMap((f) => f()),
    ] as unknown as TriggerDef[],
    hubTriggers: (hub) => {
      const over = CAMPAIGN_HOOKS.hubTriggerOverrides.flatMap((f) => f());
      const ids = new Set(over.map((t) => t.id));
      return [...hub.filter((t) => !ids.has(t.id)), ...over] as unknown as TriggerDef[];
    },
    areaSources: withCampaignPlacements,
    digTable: digTableOf,
  };
}

export interface CampaignDeps {
  game: SliceGame;
  systems: WorldSystems;
  host: WorldHost;
  ui: WorldUi;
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

/** Registers every campaign command on a fresh world systems instance. */
export function registerCampaign(d: CampaignDeps): void {
  registerHallCommand(d);
  for (const r of CAMPAIGN_HOOKS.register) r(d);
}
