/**
 * Fossils (REVIEW.md P12; world-regions draft §3.7). `reviveFossil` (src/engine/progression/
 * items) turns one into a level-1 Kindrel with an excavation capture record. The forms they
 * revive to are not designed yet: `revivesTo` is set when creature-design adds the
 * excavation-only families; until then a fossil can be dug up and kept but not revived.
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

export const FOSSILS = defineContent('item', ITEM_PROVENANCE, [
  item('fossil', 'fernspine-fossil', 'Fernspine Fossil', 'A spine pressed into stone between fern leaves.'),
  item('fossil', 'trilobe-cast', 'Trilobe Cast', 'A three-lobed shape cast in old mud.'),
  item('fossil', 'glider-imprint', 'Glider Imprint', 'The print of thin wings in a slab of shale.'),
]);
