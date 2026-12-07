import type { FlagId } from '../../../contracts/ids';

/** The flag a ground item sets once picked up. */
export function pickupFlag(areaId: string, objectId: string): FlagId {
  return `item-${areaId}-${objectId}-taken` as FlagId;
}
