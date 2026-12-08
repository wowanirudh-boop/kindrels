/** Mistcloister's store (track WD-terrace): the shared interior from `content/_lib/services.ts`. */
import { defineArea, storeArea } from '../../../_lib';

export const AREA = defineArea(
  storeArea({
    town: 'mistcloister',
    regionId: 'terrace',
    name: 'Mistcloister',
  }),
);
