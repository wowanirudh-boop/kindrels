/** Oasis Rest's store (track WD-starwell): the shared interior from `content/_lib/services.ts`. */
import { defineArea, storeArea } from '../../../_lib';
import { withStoreRegular } from './store-regular';

export const AREA = defineArea(
  withStoreRegular(storeArea({ town: 'oasis-rest', regionId: 'starwell', name: 'Oasis Rest' })),
);
