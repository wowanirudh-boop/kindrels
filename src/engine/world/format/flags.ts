/**
 * Collision flags (world-regions draft §3.1). One 16-bit mask per tile. The meaning of each
 * flag is the step rule's (`step.ts`); the format only stores them.
 */

import { TILE_FLAG_NAMES, TILE_FLAGS, type TileFlagName } from '../../../contracts/area';

export { LEDGE_MASK, TILE_FLAG_NAMES, TILE_FLAGS, type TileFlagName } from '../../../contracts/area';

export function isTileFlagName(s: string): s is TileFlagName {
  return Object.hasOwn(TILE_FLAGS, s);
}

/** The mask of a list of flag names. */
export function flagMask(names: readonly TileFlagName[]): number {
  let m = 0;
  for (const n of names) m |= TILE_FLAGS[n];
  return m;
}

/** The names set in a mask, in declaration order. */
export function flagNames(mask: number): TileFlagName[] {
  return TILE_FLAG_NAMES.filter((n) => (mask & TILE_FLAGS[n]) !== 0);
}

/** The highest elevation level (levels are 0–3). */
export const MAX_ELEVATION = 3;
