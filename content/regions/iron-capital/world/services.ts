/**
 * The Iron Capital's service interiors (track WD-iron-capital, owner direction v0.62). The
 * shared store interior (`content/_lib/services.ts`) holds the clerk and one shopper, and
 * `T.store` takes one tip giver; each Iron Capital store adds a second, a regular by the west
 * shelves, so every interior has two people with tips. Their lines are in `scripts.ts`.
 */
import type { AreaSource } from '../../../../src/contracts/area';

/** The NPC id of the store's second tip giver. */
export const STORE_REGULAR = 'regular';

/** A store interior with the regular standing by the west shelves, facing the room. */
export function withStoreRegular(store: AreaSource): AreaSource {
  return {
    ...store,
    objects: [...(store.objects ?? []), { kind: 'npc', id: STORE_REGULAR, x: 3, y: 7, facing: 'right' }],
  };
}
