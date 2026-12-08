/**
 * Slagfield (track R7): the second geothermal route, under the great smokestacks. Slag ash patches hold the walking habitat. The east end runs on to the conscription depots.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'slagfield',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Slagfield',
  climate: 'hot',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '############################################',
    '#..........................................#',
    '#...................####...................#',
    '#...................####....L..L..L..L..L..#',
    '#...................####...................#',
    '#............................L...L....L....#',
    '#...hhhhhhhhhhhhhh.........................#',
    '#...hhhhhhhhhhhhhh.........................#',
    '#...hhhhhhhhhhhhhh.ii......................#',
    '#...hhhhhhhhhhhhhh.ii......................#',
    '#...hhhhhhhhhhhhhh..........................',
    '#...hhhhhhhhhhhhhh...._____________________.',
    '#...hhhhhhhhhhhhhh...._____________________.',
    '#...hhhhhhhhhhhhhh...._____________________.',
    '#...hhhhhhhhhhhhhh...._____________________.',
    '#...hhhhhhhhhhhhhh....___...................',
    '#.....................___...................',
    '#.....................___...........i......#',
    '#.####................___.i................#',
    '#.####................___..................#',
    '#.####..............ii___...hhhhhhhhhhhh...#',
    '#...................ii___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh......___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh......___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh......___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh......___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh......___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh......___...hhhhhhhhhhhh...#',
    '#.....hhhhhhhhhh..i...___..................#',
    '#.....hhhhhhhhhh......___.........######...#',
    '#.....................___.........######...#',
    '#.....................___.........######...#',
    '#.....................___..................#',
    '####################_______#################',
  ],
  seams: [
    { edge: 'down', areaId: 'smelter-road', offset: 0, range: [20, 27] },
    { edge: 'right', areaId: 'depot-row', offset: 0, range: [10, 17] },
  ],
  objects: [
    // NPC-REGION: living NPCs and pickups.
    pickup(42, 1, 'stamina-draught'),
    pickup(1, 32, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 21, y: 30, text: 'Slagfield. The smokestacks run day and night.' },
    { kind: 'npc', id: 'slag-traveller', x: 24, y: 30, facing: 'up' },
  ],
  habitats: [
    { habitatId: 'slagfield-ash', rect: [4, 6, 14, 10] },
    { habitatId: 'slagfield-ash', rect: [28, 20, 12, 8] },
    { habitatId: 'slagfield-ash', rect: [6, 22, 10, 8] },
  ],
  spawn: { x: 23, y: 31, facing: 'up' },
});
