/** Minerals from excavation (world-regions draft §3.7): the inputs of Artificer crafting (`recipes.ts`). */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

const min = (id: string, name: string, what: string) =>
  item('mineral', id, name, `A mineral dug from the ground: ${what}. Crafting material.`);

export const MINERALS = defineContent('item', ITEM_PROVENANCE, [
  min('raw-quartz', 'Raw Quartz', 'cloudy and common'),
  min('iron-nodule', 'Iron Nodule', 'heavy and rust-red'),
  min('copper-seam', 'Copper Seam', 'a green-veined chip'),
  min('salt-crystal', 'Salt Crystal', 'a clean cube of salt'),
  min('glow-amber', 'Glow Amber', 'amber with a faint inner light'),
]);
