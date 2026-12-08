/** Mistcloister's mending house (track WD-terrace): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({
    town: 'mistcloister',
    regionId: 'terrace',
    name: 'Mistcloister',
  }),
);
