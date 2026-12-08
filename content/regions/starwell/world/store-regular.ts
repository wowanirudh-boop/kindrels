/**
 * A second person in every Starwell store (track WD-starwell, owner direction v0.62: two folk
 * per service interior). The shared store interior (`content/_lib/services.ts`) seats one
 * shopper; this adds a regular by the left shelves, clear of the walk from the door to the
 * counter. Their lines are in `./scripts.ts` (`T.folk(storeId(town), STORE_REGULAR, …)`).
 */
import type { AreaSource } from '../../../../src/contracts/area';

/** The NPC id of the store regular. */
export const STORE_REGULAR = 'store-regular';

/** The store interior with its regular standing by the shelves. */
export function withStoreRegular(store: AreaSource): AreaSource {
  return {
    ...store,
    objects: [...(store.objects ?? []), { kind: 'npc', id: STORE_REGULAR, x: 3, y: 7, facing: 'right' }],
  };
}
