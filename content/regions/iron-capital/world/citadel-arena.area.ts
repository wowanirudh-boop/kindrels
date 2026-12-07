/**
 * The Citadel arena (world-regions draft §9): the championship venue, a ring of stands around a sand floor on the capital's geothermal heat (hot), entered from the Old Quarter's Citadel door. The sand floor is open to walk; the championship itself is T27's.
 */
import { defineArea } from '../../../_lib';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'citadel-arena',
  regionId: 'iron-capital',
  kind: 'venue',
  name: 'Citadel arena',
  climate: 'hot',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '########################################',
    '#======================================#',
    '#======================================#',
    '#======================================#',
    '#=======BBBBBBBBBBBBBBBBBBBBBBBB=======#',
    '#=======BBBBBBBBBBBBBBBBBBBBBBBB=======#',
    '#=======BBBBBBBBBBBBBBBBBBBBBBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBByyyyyyyyyyyyyyyyyyBBB=======#',
    '#=======BBBBBBBBBByyyyBBBBBBBBBB=======#',
    '#=======BBBBBBBBBByyyyBBBBBBBBBB=======#',
    '#=======BBBBBBBBBByyyyBBBBBBBBBB=======#',
    '#======================================#',
    '#======================================#',
    '#=TTTT============================TTTT=#',
    '#=TTTT============================TTTT=#',
    '#=TTTT============================TTTT=#',
    '#=TTTT============================TTTT=#',
    '#=TTTT============================TTTT=#',
    '#======================================#',
    '#===================D==================#',
    '########################################',
  ],
  warps: [
    { id: 'entrance', x: 20, y: 28, exit: 'up', to: { areaId: 'old-quarter', warpId: 'citadel-door' } },
  ],
  objects: [{ kind: 'sign', id: 'arena-sign', x: 17, y: 21, text: 'Citadel arena.' }],
  spawn: { x: 20, y: 27, facing: 'up' },
});
