/**
 * Equipped slot counts (owner question M1a; creatures-progression draft §3.7, Q1).
 *
 * The owner has not decided the counts; 6 moves + 2 combos is the recommendation. Every
 * function that needs a count takes a `LoadoutSlots` parameter defaulting to this constant,
 * and nothing else in the code base assumes the numbers, so changing them is a one-line edit.
 */
export interface LoadoutSlots {
  readonly moves: number;
  readonly combos: number;
}

/** Gate M1a: provisional (recommended 6 + 2). */
export const LOADOUT_SLOTS: LoadoutSlots = Object.freeze({ moves: 6, combos: 2 });
