/**
 * A second customer inside every Fjord store (track WD-fjord). The shared store interior
 * (`content/_lib/services.ts`) holds one shopper; owner direction v0.62 asks for two people
 * with tips in each interior, so the Fjord stores add one more here, in content. The buyer
 * stands on the floor by the west shelves, across the mat from the shopper.
 */
import type { AreaSource } from '../../../../src/contracts/area';

/** The buyer's NPC id inside each store (its lines are in `scripts.ts`). */
export const FJORD_STORE_BUYER = 'buyer';

export function withStoreBuyer(store: AreaSource): AreaSource {
  return {
    ...store,
    objects: [...(store.objects ?? []), { kind: 'npc', id: FJORD_STORE_BUYER, x: 3, y: 7, facing: 'up' }],
  };
}
