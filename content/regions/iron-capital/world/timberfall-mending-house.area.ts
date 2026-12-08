/** Timberfall's mending house: the healer at the counter, and the respawn point (track WD-iron-capital). */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'timberfall', regionId: 'iron-capital', name: 'Timberfall' }),
);
