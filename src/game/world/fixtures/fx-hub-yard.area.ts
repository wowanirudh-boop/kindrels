/** Fixture: the hub side of the region gate. */
import type { AreaSource } from '../../../engine/world/format';
import { FIXTURE_LEGEND } from './legend';

export const AREA: AreaSource = {
  id: 'fx-hub-yard',
  regionId: 'hub',
  kind: 'town',
  name: 'Fixture hub yard',
  climate: 'plains',
  legend: FIXTURE_LEGEND,
  ground: [
    '########################',
    '#......................#',
    '#..TT..............TT..#',
    '#......................#',
    '#......................#',
    '#......................#',
    '_______________________#',
    '#......................#',
    '#......................#',
    '#..TT..............TT..#',
    '#......................#',
    '#......................#',
    '########################',
  ],
  warps: [
    { id: 'from-gate', x: 0, y: 6, to: { areaId: 'fx-gatehouse', warpId: 'gate-return' }, exit: 'right' },
  ],
  spawn: { x: 3, y: 6, facing: 'left' },
};
