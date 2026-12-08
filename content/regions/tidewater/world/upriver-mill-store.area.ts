/** Upriver Mill's store (track WD-CORE): the shared interior from `content/_lib/services.ts`. */
import { defineArea, storeArea } from '../../../_lib';

export const AREA = defineArea(
  storeArea({ town: 'upriver-mill', regionId: 'tidewater', name: 'Upriver Mill' }),
);
