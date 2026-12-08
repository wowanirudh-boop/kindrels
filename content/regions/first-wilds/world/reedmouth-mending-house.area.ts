/** Reedmouth's mending house (track WD-first-wilds): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'reedmouth', regionId: 'first-wilds', name: 'Reedmouth' }),
);
