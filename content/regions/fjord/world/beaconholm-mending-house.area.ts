/** Beaconholm's mending house (track WD-fjord): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'beaconholm', regionId: 'fjord', name: 'Beaconholm' }),
);
