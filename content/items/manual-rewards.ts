/**
 * Move manuals during the campaign (track ECON; design document §14 v0.29: moves are learned
 * through levelling and from external sources; §14's source list names trainers and
 * championship rewards). Manuals are never bought or sold (owner answer M6: shops sell orbs,
 * healing and held items only), so the campaign hands them out as hall rewards: every
 * `CREST_MANUAL_EVERY`-th crest the player holds comes with the next manual below, in learn-
 * tier order, so later manuals arrive when the team can learn them. The three manuals kept for
 * the Horizon Spire's streak rewards (content/endgame/facilities.ts) stay endgame-only.
 */

/** A manual comes with every third crest (crests 3, 6, …, 39 of the campaign's 47). */
export const CREST_MANUAL_EVERY = 3;

/** The campaign's manuals in the order they are given (learn tier II first, then III, IV, V). */
export const CREST_MANUALS: readonly string[] = Object.freeze([
  'manual-hold-fast',
  'manual-whistling-wind',
  'manual-steady-breath',
  'manual-drowsy-pollen',
  'manual-rain-chant',
  'manual-snow-song',
  'manual-shard-scatter',
  'manual-echo-burst',
  'manual-storm-call',
  'manual-sun-call',
  'manual-sand-call',
  'manual-thread-trap',
  'manual-charged-field',
]);
