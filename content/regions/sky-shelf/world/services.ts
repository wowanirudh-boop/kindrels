/**
 * Sky Shelf service interiors (track WD-sky-shelf, owner direction v0.62). The mending houses
 * use the shared interior as it is. The stores add a second tip-giver, the `regular`, by the
 * west shelves: the shared store interior has room for one shopper only, and the brief asks for
 * two people with tips in every interior. The ids stay fixed so scripts.ts can find them.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { storeArea } from '../../../_lib';

/** The second person in every Sky Shelf store, mirrored across from the shared shopper. */
export const STORE_REGULAR = 'regular';

/** A Sky Shelf town's store interior, with the regular standing by the west shelves. */
export function skyShelfStore(town: string, name: string): AreaSource {
  const base = storeArea({ town, regionId: 'sky-shelf', name });
  return {
    ...base,
    objects: [...(base.objects ?? []), { kind: 'npc', id: STORE_REGULAR, x: 3, y: 7, facing: 'up' }],
  };
}
