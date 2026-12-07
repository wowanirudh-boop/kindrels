/**
 * Iron Capital script hooks (track R7): named, empty hooks for the story track (T12b onward)
 * to fill. No dialogue is written here: the story bible gates it (owner decision M3). Each hook
 * is an `enterArea` trigger with an empty script, so wiring it up later is a content change
 * only. Content may import only contracts, so the trigger shape mirrors the script engine's
 * `TriggerDef` (`enterArea`).
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';

export interface HookTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId;
  script: readonly EventCmd[];
  /** What the hook is for, so the story track can find it without reading the maps. */
  purpose: string;
}

const region: RegionId = 'iron-capital';
const hook = (id: string, areaId: string, purpose: string): HookTrigger => ({
  id,
  on: 'enterArea',
  areaId,
  region,
  script: [],
  purpose,
});

export const IRON_CAPITAL_HOOKS: readonly HookTrigger[] = [
  // Town arrival: one per town.
  hook('ironcap-arrive-foundry-ward', 'foundry-ward', 'town arrival; the region gate (first entry)'),
  hook('ironcap-arrive-canal-ward', 'canal-ward', 'town arrival'),
  hook('ironcap-arrive-old-quarter', 'old-quarter', 'town arrival'),
  hook('ironcap-arrive-grainhold', 'grainhold', 'town arrival'),
  hook('ironcap-arrive-quarrytown', 'quarrytown', 'town arrival'),
  hook('ironcap-arrive-portwatch', 'portwatch', 'town arrival'),
  hook('ironcap-arrive-timberfall', 'timberfall', 'town arrival'),
  // Faction locations named in the sketch.
  hook('ironcap-conscription-depots', 'depot-row', 'faction location: the conscription depots'),
  hook('ironcap-smokestacks', 'slagfield', 'faction location: the great smokestacks'),
  hook('ironcap-clock-tower', 'old-quarter', 'faction location: the clock tower (the Old Quarter)'),
  hook('ironcap-metro-line', 'metro-concourse', 'the metro; fast travel once the line is restored'),
  // The clue site: the old depot bunkers.
  hook('ironcap-clue-site', 'bunker-complex', 'the clue site (a working choice: the depot bunkers)'),
  // The championship venue.
  hook('ironcap-championship-venue', 'citadel-arena', 'the championship venue: the Citadel arena'),
];
