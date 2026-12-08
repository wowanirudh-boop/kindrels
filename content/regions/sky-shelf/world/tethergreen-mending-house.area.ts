/** Tethergreen's mending house (track WD-sky-shelf): the shared interior from `content/_lib/services.ts`. */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'tethergreen', regionId: 'sky-shelf', name: 'Tethergreen' }),
);
