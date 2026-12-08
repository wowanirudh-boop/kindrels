/**
 * Keepsakes (track NPC-CORE): key items that side quests send the player to find or deliver.
 * They are kept, never used up, and do nothing in battle; the quest giver takes them back.
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

export const KEEPSAKES = defineContent('item', ITEM_PROVENANCE, [
  // Tidewater: the Cradlewater fisher's float, lost on Glasswater Flats.
  item(
    'key',
    'lucky-float',
    'Lucky Float',
    'A painted cork float, worn smooth. A fisher in Cradlewater lost it.',
  ),
]);
