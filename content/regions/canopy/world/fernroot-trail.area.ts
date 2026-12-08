/**
 * Fernroot Trail (track R5): the first route, between Rootfall and the savanna. Three fern-undergrowth
 * patches (walk habitat) beside a winding trail. Levels [40, 110].
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'fernroot-trail',
  regionId: 'canopy',
  kind: 'route',
  name: 'Fernroot Trail',
  climate: 'forest',
  legend: CANOPY_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T..T...............T........T..........T..............TT',
    'T.T............................T...................T...T',
    'T...T..T.,,,,,,,,,,,,...................,,,,,,,,,,,,...T',
    'T........,,,,,,,,,,,,..T..........T.....,,,,,,,,,,,,...T',
    'T.....T..,,,,,,,,,,,,.....T.............,,,,,,,,,,,,..TT',
    'T........,,,,,,,,,,,,......T.....T..T...,,,,,,,,,,,,..TT',
    'T..T...T.,,,,,,,,,,,,...............T...,,,,,,,,,,,,...T',
    'T........,,,,,,,,,,,,.............T.....,,,,,,,,,,,,T..T',
    'T....T.TT.....___..............TT...........___....T.T.T',
    'T......T.....T___...T.........T.........T...___..T...TTT',
    '________......___.....T.T...........T.__________________',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    'T............T..............___TT.....__________________',
    'T....T....T..T........,,,,,,,,,,,,,,............T.T...TT',
    'T...T...T.............,,,,,,,,,,,,,,.T......T..T.....T.T',
    'TT..T....T..T.........,,,,,,,,,,,,,,........T..........T',
    'T.....................,,,,,,,,,,,,,,.....T....T........T',
    'T.....................,,,,,,,,,,,,,,...............T...T',
    'T...T...T..........T..,,,,,,,,,,,,,,.......T....T......T',
    'T...............T.TT..T.T...T.T.....T......T......T.T..T',
    'T.T......T......................T..................T...T',
    'T......................................................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  seams: [
    { edge: 'left', areaId: 'rootfall', offset: 2, range: [11, 15] },
    { edge: 'right', areaId: 'broadgrass-savanna', offset: 1, range: [12, 16] },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    { kind: 'npc', id: 'fernroot-counter', x: 30, y: 23, facing: 'up' },
    pickup(52, 2, 'mending-salve'),
    pickup(1, 23, 'field-orb', { qty: 2 }),
    pickup(54, 24, 'clearwater-drops', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 10, text: 'Fernroot Trail: Rootfall to the savanna.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'fernroot-hiker', x: 24, y: 10, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'fernroot-undergrowth', rect: [9, 3, 12, 6] },
    { habitatId: 'fernroot-undergrowth', rect: [22, 16, 14, 6] },
    { habitatId: 'fernroot-undergrowth', rect: [40, 3, 12, 6] },
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});
