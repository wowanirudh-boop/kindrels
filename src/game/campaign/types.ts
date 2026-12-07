/**
 * Types shared across the campaign modules (track I6), kept apart so the modules import each
 * other in one direction only.
 */
import type { FamilyId, TypeId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';

export type Facing = 'up' | 'down' | 'left' | 'right';

/**
 * Where a trainer stands. Regions give a tile, except where T24 names only the area (the Fjord
 * Isles): then `x`/`y` are absent and the game picks a free tile (`./world.ts`).
 */
export interface TrainerPlacement {
  trainerId: string;
  areaId: string;
  x?: number;
  y?: number;
  facing: Facing;
}

/** A returning named entrant of the championship (T24's `*_RETURNING`). */
export interface ReturningEntrant {
  trainer: TrainerDef;
  tier: 'D' | 'C' | 'B' | 'A' | 'S';
}

export interface RosterFamilyLike {
  familyId: FamilyId;
  types: readonly TypeId[];
}
