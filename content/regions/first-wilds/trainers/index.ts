/**
 * Every First Wilds trainer (track T24): route and town trainers, the five halls, the Iron
 * Fleet's faction battles and the championship staff, with the tiles they stand on.
 *
 * `FIRST_WILDS_REGION.hallIds` is still empty in `region.ts` (the world track's file); the
 * region with its halls listed is `FIRST_WILDS_REGION_WITH_HALLS`, until the integrator moves
 * the ids into `region.ts`.
 */
import type { TrainerId } from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import type { RegionDef } from '../../../../src/contracts/world';
import { FIRST_WILDS_REGION } from '../region';
import { FIRST_WILDS_CHAMPION, FIRST_WILDS_COUNCIL } from './championship';
import type { PlacedTrainer, TrainerSpot } from './defs';
import { FIRST_WILDS_FACTION_TRAINERS } from './factions';
import { FIRST_WILDS_HALL_IDS, FIRST_WILDS_HALLS } from './halls';
import { FIRST_WILDS_HARD_ONLY } from './hard';
import { FIRST_WILDS_QUEST_TRAINER_DEFS } from './quests';
import { FIRST_WILDS_ROUTE_TRAINERS } from './routes';
import { FIRST_WILDS_STORY_TRAINER_DEFS } from './story';

export * from './championship';
export * from './defs';
export * from './factions';
export * from './halls';
export * from './quests';
export * from './routes';
export * from './story';

/** Every placed trainer: routes and towns, halls (master first), the faction, the staff. */
export const FIRST_WILDS_PLACED: readonly PlacedTrainer[] = [
  ...FIRST_WILDS_ROUTE_TRAINERS,
  // Hard- and Master-only route trainers (owner decision v0.76).
  ...FIRST_WILDS_HARD_ONLY,
  ...FIRST_WILDS_HALLS.flatMap((h) => [h.master, ...h.juniors]),
  ...FIRST_WILDS_FACTION_TRAINERS,
  ...FIRST_WILDS_COUNCIL,
  FIRST_WILDS_CHAMPION,
];

/**
 * Every First Wilds trainer: the placed ones, then those only story scenes battle (./story),
 * then those only town quests battle (./quests).
 */
export const FIRST_WILDS_TRAINERS: readonly TrainerDef[] = [
  ...FIRST_WILDS_PLACED.map((p) => p.def),
  ...FIRST_WILDS_STORY_TRAINER_DEFS,
  ...FIRST_WILDS_QUEST_TRAINER_DEFS,
];

export const FIRST_WILDS_TRAINER_MAP: ReadonlyMap<TrainerId, TrainerDef> = new Map(
  FIRST_WILDS_TRAINERS.map((t) => [t.id, t]),
);

/** Where each placed trainer stands. */
export const FIRST_WILDS_TRAINER_SPOTS: readonly TrainerSpot[] = FIRST_WILDS_PLACED.flatMap((p) =>
  p.spot ? [p.spot] : [],
);

export const FIRST_WILDS_HALL_DEFS: readonly HallDef[] = FIRST_WILDS_HALLS.map((h) => h.def);

/** The region with its halls listed in story order. */
export const FIRST_WILDS_REGION_WITH_HALLS: RegionDef = {
  ...FIRST_WILDS_REGION,
  hallIds: [...FIRST_WILDS_HALL_IDS],
};

/** The High Council in battle order, and the champion, for `createChampionship`. */
export const FIRST_WILDS_COUNCIL_IDS: readonly TrainerId[] = FIRST_WILDS_COUNCIL.map((c) => c.def.id);
export const FIRST_WILDS_CHAMPION_ID: TrainerId = FIRST_WILDS_CHAMPION.def.id;
