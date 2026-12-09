/** Sky Shelf trainers, halls, faction battles and the championship (track T24). */
export * from './championship';
export * from './common';
export * from './difficulty';
export * from './factions';
export * from './halls';
export * from './routes';
export * from './story';
export * from './trials';

import type { TrainerDef } from '../../../../src/contracts/trainer';
import { SKY_SHELF_CHAMPION, SKY_SHELF_COUNCIL } from './championship';
import type { TrainerPlacement } from './common';
import { SKY_SHELF_HARD_ROUTE_DEFS, SKY_SHELF_HARD_ROUTE_SPOTS } from './difficulty';
import { SKY_SHELF_FACTION_PLACEMENTS, SKY_SHELF_FACTION_TRAINERS } from './factions';
import { SKY_SHELF_HALL_JUNIORS, SKY_SHELF_HALL_MASTERS, SKY_SHELF_HALL_PLACEMENTS } from './halls';
import { SKY_SHELF_ROUTE_PLACEMENTS, SKY_SHELF_ROUTE_TRAINERS } from './routes';

/**
 * Every authored Sky Shelf trainer met in the world. The trainers only story scenes battle are
 * `SKY_SHELF_STORY_TRAINERS` (./story), outside this list: they stand on no tile.
 */
export const SKY_SHELF_TRAINERS: readonly TrainerDef[] = [
  ...SKY_SHELF_HALL_MASTERS,
  ...SKY_SHELF_HALL_JUNIORS,
  ...SKY_SHELF_ROUTE_TRAINERS,
  ...SKY_SHELF_FACTION_TRAINERS,
  ...SKY_SHELF_COUNCIL,
  SKY_SHELF_CHAMPION,
  // Hard- and Master-only route trainers (owner decision v0.76; `difficulties` on each).
  ...SKY_SHELF_HARD_ROUTE_DEFS,
];

/** Where every placed trainer stands (the High Council and champion battle in the venue's stages). */
export const SKY_SHELF_TRAINER_PLACEMENTS: readonly TrainerPlacement[] = [
  ...SKY_SHELF_HALL_PLACEMENTS,
  ...SKY_SHELF_ROUTE_PLACEMENTS,
  ...SKY_SHELF_FACTION_PLACEMENTS,
  ...SKY_SHELF_HARD_ROUTE_SPOTS,
];
