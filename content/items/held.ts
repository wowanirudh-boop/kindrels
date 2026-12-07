/**
 * Held items (REVIEW.md P4). A Kindrel holds one; it is never used up. Its effects are talent
 * kinds that accept the `item` source, so the battle reads them like an always-on talent
 * (`heldItemBattleTalent` in src/engine/progression/kindrel).
 */
import { TYPE_IDS } from '../../src/contracts/ids';
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

/** One charm per type: moves of that type ×1.1. */
export const TYPE_CHARM_MUL = 1.1;

const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const HELD = defineContent('item', ITEM_PROVENANCE, [
  ...TYPE_IDS.map((t) =>
    item('held', `${t}-charm`, `${title(t)} Charm`, `Held: the holder’s ${title(t)} moves hit 10% harder.`, [
      { kind: 'typeBoost', type: t, mul: TYPE_CHARM_MUL },
    ]),
  ),
  item('held', 'weighted-band', 'Weighted Band', 'Held: physical attacks hit with 10% more Attack.', [
    { kind: 'statBoost', stat: 'atk', mul: 1.1 },
  ]),
  item('held', 'focus-prism', 'Focus Prism', 'Held: special attacks use 10% more Special Attack.', [
    { kind: 'statBoost', stat: 'spa', mul: 1.1 },
  ]),
  item('held', 'bark-vest', 'Bark Vest', 'Held: 10% more Defence against physical hits.', [
    { kind: 'statBoost', stat: 'def', mul: 1.1 },
  ]),
  item('held', 'calm-pendant', 'Calm Pendant', 'Held: 10% more Special Defence against special hits.', [
    { kind: 'statBoost', stat: 'spd', mul: 1.1 },
  ]),
  item('held', 'sight-lens', 'Sight Lens', 'Held: moves are 10% more accurate.', [
    { kind: 'accuracyBoost', mul: 1.1 },
  ]),
  item('held', 'whetstone-chip', 'Whetstone Chip', 'Held: critical hits come one stage easier.', [
    { kind: 'critBoost', by: 1 },
  ]),
  item('held', 'breath-bead', 'Breath Bead', 'Held: regains 3 more stamina each turn.', [
    { kind: 'staminaRegen', add: 3 },
  ]),
  item('held', 'thrift-knot', 'Thrift Knot', 'Held: moves cost 10% less stamina.', [
    { kind: 'staminaCost', mul: 0.9 },
  ]),
  item('held', 'kite-feather', 'Kite Feather', 'Held: the holder floats above the ground.', [
    { kind: 'airborne' },
  ]),
  item('held', 'wool-scarf', 'Wool Scarf', 'Held: the holder cannot get frostbite.', [
    { kind: 'statusImmunity', status: 'frostbite' },
  ]),
  item('held', 'damp-moss', 'Damp Moss', 'Held: the holder cannot be burned.', [
    { kind: 'statusImmunity', status: 'burn' },
  ]),
  item('held', 'bell-earring', 'Bell Earring', 'Held: the holder cannot fall asleep.', [
    { kind: 'statusImmunity', status: 'sleep' },
  ]),
]);
