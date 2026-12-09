/**
 * Every Iron Capital trainer, hall, faction battle and placement (track T24), gathered for the
 * game and the tests. Plain data, not registry packs (see `common.ts`).
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { IRON_CAPITAL_CHAMPION, IRON_CAPITAL_COUNCIL_TRAINERS } from './championship';
import type { TrainerSpot } from './common';
import { IRON_CAPITAL_FACTION_SPOTS, IRON_CAPITAL_FACTION_TRAINERS } from './factions';
import { IRON_CAPITAL_HALL_SPOTS, IRON_CAPITAL_HALL_TRAINERS } from './halls';
import { IRON_CAPITAL_HARD_SPOTS, IRON_CAPITAL_HARD_TRAINERS } from './hard';
import { IRON_CAPITAL_ROUTE_SPOTS, IRON_CAPITAL_ROUTE_TRAINERS } from './routes';
import { IRON_CAPITAL_STORY_TRAINERS } from './story';

export * from './championship';
export * from './common';
export * from './factions';
export * from './halls';
export * from './hard';
export * from './plans';
export * from './routes';
export * from './story';

export const IRON_CAPITAL_TRAINERS: readonly TrainerDef[] = [
  ...IRON_CAPITAL_ROUTE_TRAINERS,
  ...IRON_CAPITAL_HARD_TRAINERS,
  ...IRON_CAPITAL_HALL_TRAINERS,
  ...IRON_CAPITAL_FACTION_TRAINERS,
  ...IRON_CAPITAL_STORY_TRAINERS,
  ...IRON_CAPITAL_COUNCIL_TRAINERS,
  IRON_CAPITAL_CHAMPION,
];

export const IRON_CAPITAL_TRAINER_SPOTS: readonly TrainerSpot[] = [
  ...IRON_CAPITAL_ROUTE_SPOTS,
  ...IRON_CAPITAL_HARD_SPOTS,
  ...IRON_CAPITAL_HALL_SPOTS,
  ...IRON_CAPITAL_FACTION_SPOTS,
];
