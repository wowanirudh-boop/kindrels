/**
 * The Starwell Desert's trainers (track T24): halls, route and town trainers, the Observatory's
 * staff, the Claim Company's faction battles and the championship. Plain data, like the
 * region's world and habitats: the region, area and habitat records are not registry packs yet,
 * so trainer and hall packs would dangle; the game and the tests read these modules directly.
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { STARWELL_CHAMPION, STARWELL_COUNCIL } from './championship';
import { STARWELL_DIFFICULTY_TRAINERS } from './difficulty';
import { STARWELL_FACTION_TRAINERS } from './factions';
import { STARWELL_OBSERVATORY_TRAINERS, STARWELL_ROUTE_TRAINERS } from './field';
import { STARWELL_HALL_TRAINERS } from './halls';

export { STARWELL_TRAINER_PROVENANCE, trainerIdOf } from './_helpers';
export * from './championship';
export * from './difficulty';
export * from './factions';
export * from './field';
export * from './halls';
export * from './placements';
export * from './progress';

/** Every Starwell trainer, championship included. */
export const STARWELL_TRAINERS: readonly TrainerDef[] = [
  ...STARWELL_HALL_TRAINERS,
  ...STARWELL_ROUTE_TRAINERS,
  ...STARWELL_OBSERVATORY_TRAINERS,
  ...STARWELL_FACTION_TRAINERS,
  ...STARWELL_COUNCIL,
  STARWELL_CHAMPION,
  ...STARWELL_DIFFICULTY_TRAINERS,
];
export * from './rivals';
