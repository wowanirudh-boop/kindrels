/**
 * Every authored trainer (track T24's region files) by id, with its hall's type for hall
 * masters: what the look resolver needs to dress a trainer standing in the world. Loaded on
 * demand (`loadTrainerIndex`) so the trainer data stays out of the main chunk.
 */
import { CANOPY_HALLS, CANOPY_TRAINERS } from '../../../../../content/regions/canopy/trainers';
import {
  FIRST_WILDS_HALL_DEFS,
  FIRST_WILDS_TRAINERS,
} from '../../../../../content/regions/first-wilds/trainers';
import { FJORD_HALLS, FJORD_TRAINERS } from '../../../../../content/regions/fjord/trainers';
import {
  IRON_CAPITAL_HALL_DEFS,
  IRON_CAPITAL_TRAINERS,
} from '../../../../../content/regions/iron-capital/trainers';
import { SKY_SHELF_HALLS, SKY_SHELF_TRAINERS } from '../../../../../content/regions/sky-shelf/trainers';
import { STARWELL_HALL_DEFS, STARWELL_TRAINERS } from '../../../../../content/regions/starwell/trainers';
import { TERRACE_HALLS, TERRACE_TRAINERS } from '../../../../../content/regions/terrace/trainers';
import { TIDEWATER_HALLS, TIDEWATER_TRAINER_DEFS } from '../../../../../content/regions/tidewater/trainers';
import type { HallDef, TrainerDef } from '../../../../contracts/trainer';
import type { TrainerInfo } from './resolve';

export const ALL_TRAINERS: readonly TrainerDef[] = [
  ...TIDEWATER_TRAINER_DEFS,
  ...TERRACE_TRAINERS,
  ...STARWELL_TRAINERS,
  ...FJORD_TRAINERS,
  ...CANOPY_TRAINERS,
  ...SKY_SHELF_TRAINERS,
  ...IRON_CAPITAL_TRAINERS,
  ...FIRST_WILDS_TRAINERS,
];

export const ALL_HALLS: readonly HallDef[] = [
  ...TIDEWATER_HALLS,
  ...TERRACE_HALLS,
  ...STARWELL_HALL_DEFS,
  ...FJORD_HALLS,
  ...CANOPY_HALLS,
  ...SKY_SHELF_HALLS,
  ...IRON_CAPITAL_HALL_DEFS,
  ...FIRST_WILDS_HALL_DEFS,
];

export function trainerInfo(def: TrainerDef, hall?: HallDef): TrainerInfo {
  const hallType = hall ? (hall.identity ?? 'normal') : def.role === 'hallMaster' ? 'normal' : undefined;
  return {
    id: def.id,
    title: def.title,
    role: def.role,
    regionId: def.regionId,
    name: def.name,
    ...(def.classId ? { classId: def.classId } : {}),
    ...(def.factionId ? { factionId: def.factionId } : {}),
    ...(def.rivalId ? { rivalId: def.rivalId } : {}),
    ...(hallType ? { hallType } : {}),
    ...(hall ? { hallTheme: `${hall.philosophy} ${hall.teaches}` } : {}),
  };
}

/** Trainer id → what the resolver needs. */
export function buildTrainerIndex(): Map<string, TrainerInfo> {
  const halls = new Map<string, HallDef>();
  for (const h of ALL_HALLS) halls.set(h.hallMasterId, h);
  const out = new Map<string, TrainerInfo>();
  for (const d of ALL_TRAINERS) out.set(d.id, trainerInfo(d, halls.get(d.id)));
  return out;
}
