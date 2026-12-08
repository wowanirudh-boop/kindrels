/** Rootgather's store (track WD-first-wilds): the shared interior from `content/_lib/services.ts`. */
import { defineArea, storeArea } from '../../../_lib';

export const AREA = defineArea(
  storeArea({ town: 'rootgather', regionId: 'first-wilds', name: 'Rootgather' }),
);
