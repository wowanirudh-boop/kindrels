/**
 * The Canopy Ruins' trainers (track T24): halls, route and town trainers, the Dominion survey
 * crew, story battles and the championship. Plain data, like the region world: the game and the
 * tests read these modules directly (the content registry has no region packs yet).
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { CANOPY_CHAMPIONSHIP_STAFF } from './championship';
import { CANOPY_FACTION_TRAINERS, CANOPY_STORY_TRAINERS } from './faction';
import { CANOPY_HALL_TRAINERS } from './halls';
import { CANOPY_ROUTE_TRAINERS } from './route';

export * from './championship';
export * from './faction';
export * from './halls';
export * from './placements';
export * from './positions';
export * from './route';

/** Every Canopy trainer: halls, routes, the survey crew, story battles, High Council and champion. */
export const CANOPY_TRAINERS: readonly TrainerDef[] = [
  ...CANOPY_HALL_TRAINERS,
  ...CANOPY_ROUTE_TRAINERS,
  ...CANOPY_FACTION_TRAINERS,
  ...CANOPY_STORY_TRAINERS,
  ...CANOPY_CHAMPIONSHIP_STAFF,
];
export * from './rivals';
