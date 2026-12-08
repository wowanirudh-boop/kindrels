/** Oasis Rest's mending house (track WD-starwell): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'oasis-rest', regionId: 'starwell', name: 'Oasis Rest' }),
);
