/** Undershore's mending house (track WD-sky-shelf): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'undershore', regionId: 'sky-shelf', name: 'Undershore' }),
);
