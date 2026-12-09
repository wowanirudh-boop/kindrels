/**
 * Tidewater trainers, halls, faction battles and championship data (track T24). See NOTES.md
 * for the counts, the pacing and how the playable slice switches to this data.
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { TIDEWATER_CHAMPION, TIDEWATER_COUNCIL_TRAINERS } from './championship';
import type { TrainerPlacement, TrainerSpot } from './define';
import { placementsOf } from './define';
import {
  applyDifficultyContent,
  TIDEWATER_DIFFICULTY_CONTENT_LIVE,
  tidewaterHardTrainers,
} from './difficulty';
import { TIDEWATER_FACTION_TRAINERS } from './factions';
import { TIDEWATER_HALL_TRAINERS } from './halls';
import { TIDEWATER_ROUTE_TRAINERS } from './routes';

export * from './championship';
export * from './define';
export * from './difficulty';
export * from './factions';
export * from './halls';
export * from './plan';
export * from './routes';

/** Every authored Tidewater trainer, with placements where they stand in the world. */
const AUTHORED_SPOTS: readonly TrainerSpot[] = [
  ...TIDEWATER_ROUTE_TRAINERS,
  ...TIDEWATER_HALL_TRAINERS,
  ...TIDEWATER_FACTION_TRAINERS,
  ...TIDEWATER_COUNCIL_TRAINERS,
  TIDEWATER_CHAMPION,
];

/**
 * Every authored Tidewater trainer. With the Hard and Master content live (GDD v0.76, once the
 * engine filters by difficulty), leaders carry their alternates and extra members, and the Hard-
 * and Master-only route trainers join.
 */
export const TIDEWATER_TRAINER_SPOTS: readonly TrainerSpot[] = TIDEWATER_DIFFICULTY_CONTENT_LIVE
  ? [...AUTHORED_SPOTS.map(applyDifficultyContent), ...tidewaterHardTrainers()]
  : AUTHORED_SPOTS;

/** Every authored Tidewater trainer definition. */
export const TIDEWATER_TRAINER_DEFS: readonly TrainerDef[] = TIDEWATER_TRAINER_SPOTS.map((s) => s.def);

/** Every trainer who stands in the world, and where (the game lays these over the areas). */
export const TIDEWATER_TRAINER_PLACEMENTS: readonly TrainerPlacement[] =
  placementsOf(TIDEWATER_TRAINER_SPOTS);
export * from './leader-plans';
export * from './rivals';
