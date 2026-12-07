/**
 * Shop stock by town tier (owner answer M6: shops sell orbs, healing and held items). A
 * town's shop sells everything of its tier and below. Tiers run 1–5; a region's town data
 * may set its tier, and `townTierFor` in src/engine/economy gives the default from k and
 * the town's story position.
 */

/** The highest town tier. */
export const MAX_TOWN_TIER = 5;

/** The items each tier adds to the tiers below it. */
export const SHOP_TIER_ADDS: Readonly<Record<number, readonly string[]>> = Object.freeze({
  1: ['field-orb', 'mending-salve', 'clearwater-drops'],
  2: ['keen-orb', 'deep-salve', 'rekindle-spark', 'stamina-draught', 'meadow-orb', 'shore-orb', 'canopy-orb'],
  3: [
    'remedy-tonic',
    'ember-orb',
    'frost-orb',
    'dune-orb',
    'dusk-orb',
    'squall-orb',
    'lull-orb',
    'weighted-band',
    'focus-prism',
    'bark-vest',
    'calm-pendant',
    'wool-scarf',
    'damp-moss',
    'bell-earring',
    'normal-charm',
    'fire-charm',
    'water-charm',
    'grass-charm',
    'electric-charm',
    'ice-charm',
    'poison-charm',
    'bug-charm',
    'fighting-charm',
    'psychic-charm',
    'dark-charm',
    'ghost-charm',
    'dragon-charm',
    'terra-charm',
    'rock-charm',
    'air-charm',
    'metal-charm',
  ],
  4: [
    'summit-orb',
    'whole-tonic',
    'sight-lens',
    'whetstone-chip',
    'breath-bead',
    'thrift-knot',
    'kite-feather',
    'light-charm',
  ],
  5: ['bright-rekindle', 'star-orb', 'astra-charm'],
});
