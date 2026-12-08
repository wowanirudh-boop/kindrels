/**
 * Northsound's store (track WD-fjord): the shared interior from `content/_lib/services.ts`, with a
 * second customer (`FJORD_STORE_BUYER`) by the west shelves, so the store has two people with tips.
 */
import { defineArea, storeArea } from '../../../_lib';
import { withStoreBuyer } from './store-buyer';

export const AREA = defineArea(
  withStoreBuyer(storeArea({ town: 'northsound', regionId: 'fjord', name: 'Northsound' })),
);
