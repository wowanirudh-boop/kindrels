/** Mirrormere's mending house (track WD-terrace): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({
    town: 'mirrormere',
    regionId: 'terrace',
    name: 'Mirrormere',
  }),
);
