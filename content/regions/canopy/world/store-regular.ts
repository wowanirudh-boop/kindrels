/**
 * A second person in every Canopy store (track WD-CANOPY). The shared store interior
 * (`content/_lib/services.ts`) has room for one shopper; the owner asked for two people with tips
 * in each service interior, so the Canopy stores add a regular by the west shelves. The id holds
 * no service word, so the sprite reads as a townsperson, not a second clerk.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { storeArea } from '../../../_lib';

/** The regular's NPC id inside every Canopy store. */
export const STORE_REGULAR = 'regular';

/** The town's store interior, with the regular standing by the west shelves. */
export function canopyStore(town: string, name: string): AreaSource {
  const base = storeArea({ town, regionId: 'canopy', name });
  return {
    ...base,
    objects: [...(base.objects ?? []), { kind: 'npc', id: STORE_REGULAR, x: 3, y: 7, facing: 'right' }],
  };
}
