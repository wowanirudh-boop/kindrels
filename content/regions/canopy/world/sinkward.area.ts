/**
 * Sinkward (track R5): the town on the lip of the great sinkhole. The cellar stair at the pit's south
 * rim goes down into the sinkhole; the lamplighter's rack hands over the Glow Lantern. The terra hall
 * stands in the north-east. Scrubreach's road comes in from the east; the mountain path leaves north.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'sinkward',
  regionId: 'canopy',
  kind: 'town',
  name: 'Sinkward',
  climate: 'plains',
  legend: CANOPY_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTT____TTTTTTTTTTTTTTTTTTT',
    'T;;;;;;;;;;;;;;;;____;;;T;;;;;;;;;;;;;;T',
    'T;;;;;T;;;;;T;;;;____;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;uuuuuuu____;;;;;LLLLLLLLL;;;;T',
    'T;;;;;;;;uXXXXXXX____;;;;;LLLLLLLLL;;;;T',
    'T;;HHHH;;uXXXXXXX____;;;;;LLLLLLLLL;;;;T',
    'T;;HHHH;;uXXXXXXX____;;;;;LLLLDLLLL;;;;T',
    'T;;HHHH;;uXXXXXXX____;;;;;;;_____;;;;;;T',
    'T;;;;;;;;uXXXXXXX____;;;;;;;_____;;;;;;T',
    'T;;;;;;;;uXXXXXXX____;;;;;;;;___;;;;;;;T',
    'T;T;;;;;;uXXXXXXX____;;;;;;;;___;;;;;;;T',
    'T;;;;T;;;uXXXuiuX____;;;;;;;;___;;;;;;;T',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    'T;;;;;;;;;;;;;T;;;;;;;;;;;;;;T;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;T;;;;;;;;;;;;;;;;;;;;;T',
    'T;;HHHH;;;;;;;;;;;;;;;;;;;;;;;;;k.kk;;;T',
    'T;;HHHH;;;;;;;;;;;;;;;;;HHHHH;;;HHHH;;;T',
    'T;;HHHH;;;;;;;;;;;;;;;;;HHHHH;;;HHHHT;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;HHHHH;;;HHHH;;;T',
    'T;;;;;;;;;;;;;;;;T;T;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;T;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   rrrr                                 ',
    '   rrrr                                 ',
    '   rrrr                                 ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   rrrr                                 ',
    '   rrrr                 rrrrr   rrrr    ',
    '   rrrr                 rrrrr   rrrr    ',
    '                        rrrrr   rrrr    ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    {
      id: 'sinkhole-stair',
      x: 14,
      y: 11,
      to: { areaId: 'great-sinkhole', warpId: 'sinkward-stair' },
      exit: 'down',
    },
    { id: 'hall-door', x: 30, y: 6, to: { areaId: 'sinkward-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'up', areaId: 'frostcap-ascent', offset: 0, range: [17, 21] },
    { edge: 'right', areaId: 'scrubreach', offset: 0, range: [12, 16] },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    pickup(38, 26, 'remedy-tonic', { hidden: true }),
    { kind: 'item', id: 'rack-lantern', x: 10, y: 17, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'sinkward-lamplighter', x: 8, y: 17, facing: 'right' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 13, text: 'Sinkward. Do not lean over the edge.' },
    { kind: 'sign', id: 'hall-sign', x: 28, y: 7, text: 'Sinkward Hall: terra.' },
    { kind: 'sign', id: 'stair-sign', x: 16, y: 12, text: 'Cellar stair: lamps required below.' },
    { kind: 'sign', id: 'lamp-sign', x: 6, y: 17, text: 'Lamplighter.' },
    // Townsfolk (track ENTRY-canopy). The mending house and the store are stamped on below.
    { kind: 'npc', id: 'sinkward-watcher', x: 8, y: 9, facing: 'right' },
    { kind: 'npc', id: 'sinkward-digger', x: 13, y: 2, facing: 'down' },
    { kind: 'npc', id: 'sinkward-student', x: 22, y: 9, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'sinkward-elder', x: 35, y: 10, facing: 'down' },
    { kind: 'npc', id: 'sinkward-kid', x: 12, y: 22, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'sinkward-herder', x: 30, y: 25, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 36, y: 14, facing: 'left' },
});

/** The mending house (red roof) and the store (blue roof), south of the main street (track WD-CANOPY). */
export const AREA = withServices(TOWN, { care: { x: 24, y: 18 }, store: { x: 32, y: 18 } });
