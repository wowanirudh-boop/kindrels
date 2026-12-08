/** Lantern Market's mending house (track WD-CORE): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'lantern-market', regionId: 'tidewater', name: 'Lantern Market' }),
);
