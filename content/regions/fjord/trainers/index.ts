/**
 * The Fjord Isles' trainers (track T24): halls, route and town trainers, faction battles and
 * the championship staff, with where each stands. Plain data, not registry packs: the region
 * (`content/regions/fjord/region.ts`) is not registered either, and a trainer or hall pack
 * naming `fjord` would be a dangling reference. The game and the tests read this module.
 */
import type { HallId, TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { FJORD_CHAMPION, FJORD_COUNCIL } from './championship';
import type { PlacedTrainer } from './define';
import { FJORD_HM_ROUTE_TRAINERS } from './difficulty';
import { FJORD_FACTION_TRAINERS } from './factions';
import { FJORD_HALL_IDS, FJORD_HALL_TRAINERS } from './halls';
import { FJORD_ROUTE_TRAINERS } from './route';

export * from './championship';
export * from './define';
export * from './difficulty';
export * from './factions';
export * from './halls';
export * from './places';
export * from './route';

/** Every trainer met in the region's areas and halls, with its area. */
export const FJORD_PLACED_TRAINERS: readonly PlacedTrainer[] = [
  ...FJORD_ROUTE_TRAINERS,
  ...FJORD_HM_ROUTE_TRAINERS,
  ...FJORD_HALL_TRAINERS,
  ...FJORD_FACTION_TRAINERS.map(({ areaId, trainer }) => ({ areaId, trainer })),
];

/** Every Fjord Isles trainer, the championship staff included. */
export const FJORD_TRAINERS: readonly TrainerDef[] = [
  ...FJORD_PLACED_TRAINERS.map((p) => p.trainer),
  ...FJORD_COUNCIL,
  FJORD_CHAMPION,
];

export const FJORD_TRAINERS_BY_ID: ReadonlyMap<TrainerId, TrainerDef> = new Map(
  FJORD_TRAINERS.map((t) => [t.id, t]),
);

/** The region's `hallIds`, for when the region is registered. */
export const FJORD_REGION_HALL_IDS: readonly HallId[] = FJORD_HALL_IDS;
export * from './rivals';
