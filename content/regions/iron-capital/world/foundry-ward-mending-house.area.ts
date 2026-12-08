/** Foundry Ward's mending house: the healer at the counter, and the respawn point (track WD-iron-capital). */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'foundry-ward', regionId: 'iron-capital', name: 'Foundry Ward' }),
);
