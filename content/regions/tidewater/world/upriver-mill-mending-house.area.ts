/** Upriver Mill's mending house (track WD-CORE): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'upriver-mill', regionId: 'tidewater', name: 'Upriver Mill' }),
);
