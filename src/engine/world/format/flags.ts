/**
 * Collision flags (world-regions draft §3.1). One 16-bit mask per tile. The meaning of each
 * flag is the step rule's (`step.ts`); the format only stores them.
 */

export const TILE_FLAGS = {
  /** Blocks movement at the tile's own elevation. */
  SOLID: 1 << 0,
  /** Needs the `water` capability. */
  WATER: 1 << 1,
  /** One-way ledges: crossed only moving in the named direction (north = up the screen). */
  LEDGE_N: 1 << 2,
  LEDGE_E: 1 << 3,
  LEDGE_S: 1 << 4,
  LEDGE_W: 1 << 5,
  /** Wild encounters may start here (rolled by the encounter system). */
  ENCOUNTER: 1 << 6,
  /** Slows movement without the `sand` capability. */
  DEEP_SAND: 1 << 7,
  /** Needs the `climb` capability. */
  CLIMB: 1 << 8,
  /** Needs the `light` capability. */
  DARK: 1 << 9,
  /** An excavation spot (needs `dig` to dig, not to walk). */
  DIG: 1 << 10,
  /** Running is not allowed (indoors, narrow planks). */
  NO_RUN: 1 << 11,
  /** A deck at the tile's elevation (≥ 1); solid for anything beneath it. */
  BRIDGE: 1 << 12,
  /** Stairs or a ramp: steps onto or off this tile may change elevation by one. */
  STAIRS: 1 << 13,
  /** Needs the `dive` capability (a dive zone). */
  DIVE: 1 << 14,
} as const;

export type TileFlagName = keyof typeof TILE_FLAGS;
export const TILE_FLAG_NAMES = Object.keys(TILE_FLAGS) as TileFlagName[];

export const LEDGE_MASK = TILE_FLAGS.LEDGE_N | TILE_FLAGS.LEDGE_E | TILE_FLAGS.LEDGE_S | TILE_FLAGS.LEDGE_W;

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
