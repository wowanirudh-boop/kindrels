/**
 * Prices and sell values (owner answer M6, 2026-12-07: one currency; income from trainer,
 * hall and championship wins and from selling finds). The currency's placeholder name is
 * "marks"; screens read it through the string id `CURRENCY_STRING_ID`, so a rename touches
 * only the string table.
 *
 * Item kinds fall into three groups, and every kind is in exactly one:
 * - shop goods (orbs, healing, held items) have a shop price and cannot be sold back;
 * - finds (minerals, catalysts, fossils) have a sell value and are never sold in shops;
 * - manuals, key items and traversal items are never bought or sold.
 *
 * A fossil that revives to a form (`revivesTo`) has a use, so it has no sell value.
 * Prices are flat across regions; prizes grow with k (`prizes.ts`), so later regions buy
 * more of the dearer goods. Sell values are kept low: dig spots refill as the player walks,
 * so finds are a side income, never a grind.
 */
import { TYPE_IDS } from '../../src/contracts/ids';
import type { ItemKind } from '../../src/contracts/item';

/** The string id of the currency's name; the English table says "marks". */
export const CURRENCY_STRING_ID = 'economy.currency';

/** Marks a new game starts with. */
export const STARTING_MARKS = 1000;

export const SHOP_KINDS: readonly ItemKind[] = ['orb', 'healing', 'held'];
export const FIND_KINDS: readonly ItemKind[] = ['mineral', 'catalyst', 'fossil'];
export const UNTRADED_KINDS: readonly ItemKind[] = ['manual', 'key', 'traversal'];

/** Every type charm costs the same. */
const TYPE_CHARM_PRICE = 2500;

/** Shop prices in marks, by item id. */
export const SHOP_PRICES: Readonly<Record<string, number>> = Object.freeze({
  // Orbs
  'field-orb': 100,
  'keen-orb': 300,
  'summit-orb': 800,
  'ember-orb': 250,
  'frost-orb': 250,
  'meadow-orb': 250,
  'dune-orb': 250,
  'shore-orb': 250,
  'canopy-orb': 250,
  'dusk-orb': 250,
  'squall-orb': 250,
  'lull-orb': 250,
  'star-orb': 400,
  // Healing
  'mending-salve': 150,
  'deep-salve': 350,
  'whole-tonic': 1000,
  'clearwater-drops': 150,
  'remedy-tonic': 600,
  'rekindle-spark': 700,
  'bright-rekindle': 2000,
  'stamina-draught': 400,
  // Held items
  ...Object.fromEntries(TYPE_IDS.map((t) => [`${t}-charm`, TYPE_CHARM_PRICE])),
  'weighted-band': 3000,
  'focus-prism': 3000,
  'bark-vest': 3000,
  'calm-pendant': 3000,
  'sight-lens': 3000,
  'whetstone-chip': 3500,
  'breath-bead': 3500,
  'thrift-knot': 4000,
  'kite-feather': 4000,
  'wool-scarf': 2000,
  'damp-moss': 2000,
  'bell-earring': 2000,
});

/**
 * Sell values in marks, by item id. Crafting never makes money: a recipe's inputs are worth
 * at least what its output sells for (checked by tests/sim/economy).
 */
export const FIND_VALUES: Readonly<Record<string, number>> = Object.freeze({
  // Minerals
  'raw-quartz': 10,
  'iron-nodule': 20,
  'copper-seam': 20,
  'salt-crystal': 15,
  'glow-amber': 40,
  // Catalysts
  'kindling-core': 60,
  'brine-pearl': 60,
  'verdant-seed': 60,
  'thunder-quartz': 60,
  'rime-crystal': 60,
  'gloam-feather': 60,
  'halo-prism': 60,
  'wyrmhide-flake': 60,
  'echo-shell': 60,
  'growth-knot': 60,
  // Astra stones (catalysts from the rarest dig entry)
  'starfall-shard': 250,
  'comet-fragment': 250,
  'nebula-glass': 250,
  // Fossils without a revival use
  'fernspine-fossil': 150,
  'trilobe-cast': 150,
  'glider-imprint': 150,
});
