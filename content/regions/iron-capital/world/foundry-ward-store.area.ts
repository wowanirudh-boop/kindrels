/** Foundry Ward's store: the clerk at the counter and two regulars (track WD-iron-capital). */
import { defineArea, storeArea } from '../../../_lib';
import { withStoreRegular } from './services';

export const AREA = defineArea(
  withStoreRegular(storeArea({ town: 'foundry-ward', regionId: 'iron-capital', name: 'Foundry Ward' })),
);
