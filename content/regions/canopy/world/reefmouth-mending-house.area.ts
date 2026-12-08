/** Reefmouth's mending house (track WD-CANOPY): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'reefmouth', regionId: 'canopy', name: 'Reefmouth' }),
);
