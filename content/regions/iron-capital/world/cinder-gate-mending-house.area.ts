/** Cinder Gate's mending house: the healer at the counter, and the respawn point (track WD-iron-capital). */
import { defineArea, mendingHouseArea } from '../../../_lib';

export const AREA = defineArea(
  mendingHouseArea({ town: 'cinder-gate', regionId: 'iron-capital', name: 'Cinder Gate' }),
);
