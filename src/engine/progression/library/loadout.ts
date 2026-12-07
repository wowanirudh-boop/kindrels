/**
 * Equipped slot counts (owner answer M1a, 2026-12-07; creatures-progression draft §3.7).
 *
 * 4 moves + 2 combos. Learned moves stay in the permanent library, so an unequipped move can
 * always be equipped again outside battle. Every function that needs a count takes a
 * `LoadoutSlots` parameter defaulting to this constant, and nothing else in the code base
 * assumes the numbers.
 */
export interface LoadoutSlots {
  readonly moves: number;
  readonly combos: number;
}

/** Owner answer M1a: 4 moves + 2 combos. */
export const LOADOUT_SLOTS: LoadoutSlots = Object.freeze({ moves: 4, combos: 2 });
