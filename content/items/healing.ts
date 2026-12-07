/**
 * Healing items (REVIEW.md P4). In battle they are used through the item command (track T13,
 * capped per battle); outside battle through `useHealingItem` (src/engine/progression/items).
 * Stamina is a battle resource, so the stamina draught only works in battle.
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

const heal = (num: number, den: number) => ({ kind: 'heal', num, den });
const revive = (num: number, den: number) => ({ kind: 'revive', num, den });

export const HEALING = defineContent('item', ITEM_PROVENANCE, [
  item('healing', 'mending-salve', 'Mending Salve', 'Restores a third of a Kindrel’s HP.', [heal(1, 3)]),
  item('healing', 'deep-salve', 'Deep Salve', 'Restores half of a Kindrel’s HP.', [heal(1, 2)]),
  item('healing', 'whole-tonic', 'Whole Tonic', 'Restores all of a Kindrel’s HP.', [heal(1, 1)]),
  item(
    'healing',
    'clearwater-drops',
    'Clearwater Drops',
    'Clears a burn, frostbite, poison, venom, paralysis or sleep.',
    [{ kind: 'cure' }],
  ),
  item('healing', 'remedy-tonic', 'Remedy Tonic', 'Restores half of a Kindrel’s HP and clears its status.', [
    heal(1, 2),
    { kind: 'cure' },
  ]),
  item('healing', 'rekindle-spark', 'Rekindle Spark', 'Brings a fainted Kindrel back with half its HP.', [
    revive(1, 2),
  ]),
  item('healing', 'bright-rekindle', 'Bright Rekindle', 'Brings a fainted Kindrel back with all its HP.', [
    revive(1, 1),
  ]),
  item('healing', 'stamina-draught', 'Stamina Draught', 'In battle, restores 30 stamina.', [
    { kind: 'restoreStamina', amount: 30 },
  ]),
]);
