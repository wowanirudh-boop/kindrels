/** Old Quarter's mending house: the healer at the counter, and the respawn point (track WD-iron-capital). */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'old-quarter', regionId: 'iron-capital', name: 'Old Quarter' }),
);
