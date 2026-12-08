/** Canyonmouth's mending house (track WD-starwell): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'canyonmouth', regionId: 'starwell', name: 'Canyonmouth' }),
);
