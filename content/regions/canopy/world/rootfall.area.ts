/**
 * Rootfall (track R5; world-regions draft §9): the forest town at the foot of the great roots. The
 * trail comes in from Mossgate, the gate village, in the west (track ENTRY-canopy moved the hub gate
 * there). The ranger's rack, south of the street, hands over the Grapple Line; the bug and grass
 * hall stands at the north end of the main street; the mending house (red roof)
 * and the store (blue roof) are the east houses either side of the street.
 * The trail runs east into Fernroot Trail.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'rootfall',
  regionId: 'canopy',
  kind: 'town',
  name: 'Rootfall',
  climate: 'forest',
  legend: CANOPY_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T.......................T..................T',
    'T.....T.....T.....LLLLLLLLL................T',
    'T.................LLLLLLLLL................T',
    'T.................LLLLLLLLL..........TT..T.T',
    'T...............T.LLLLDLLLL................T',
    'T..T................_____....T.............T',
    'T....HHHH...HHHH.....___......HHHH...HHHH..T',
    'T....HHHH...HHHH..T.T___...T..HHHH...HHHH..T',
    'T....HHHH...HHHH.....___......HHHH...HHHH..T',
    'T.T.................T___T.....kk.k.........T',
    'T....T...............___T..T...............T',
    'T........T........T..___...................T',
    'T...........TT.......___T.................__',
    '____________________________________________',
    '____________________________________________',
    '____________________________________________',
    'T........T.......T_............T...........T',
    'T.....T.......kkkkkkkkkkkk..............T..T',
    'T...T.HHHH...........T........HHHHH..HHHH..T',
    'T.....HHHH....................HHHHH.THHHH..T',
    'T.....HHHH....................HHHHH..HHHH..T',
    'T...T............T.T....TT.............TT..T',
    'T...............T...........T..........T..TT',
    'TT.......T.......T.............T...........T',
    'T.................................T......T.T',
    'T..............T.............T.............T',
    'T.................T.............T..........T',
    'T...................T........TT....T..T....T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '     rrrr   rrrr                     rrrr   ',
    '     rrrr   rrrr              rrrr   rrrr   ',
    '     rrrr   rrrr              rrrr   rrrr   ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '      rrrr                    rrrrr  rrrr   ',
    '      rrrr                    rrrrr  rrrr   ',
    '      rrrr                    rrrrr  rrrr   ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 22, y: 5, to: { areaId: 'rootfall-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'mossgate', offset: -3, range: [14, 17] },
    { edge: 'right', areaId: 'fernroot-trail', offset: -2, range: [13, 17] },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    { kind: 'npc', id: 'rootfall-birder', x: 16, y: 24, facing: 'up' },
    pickup(42, 1, 'field-orb', { qty: 2, hidden: true }),
    { kind: 'item', id: 'rack-grapple', x: 20, y: 19, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'rootfall-ranger', x: 22, y: 19, facing: 'up' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 13, text: 'Rootfall. Rootfall Hall: north-east.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 6, text: 'Rootfall Hall: bug and grass.' },
    { kind: 'sign', id: 'ranger-sign', x: 24, y: 19, text: 'Ranger post: lines and hooks.' },
    // Services: the mending house and the store are stamped on below (track WD-CANOPY).
    // Townsfolk.
    { kind: 'npc', id: 'rootfall-elder', x: 10, y: 12, facing: 'down' },
    { kind: 'npc', id: 'rootfall-hiker', x: 27, y: 12, facing: 'down' },
    { kind: 'npc', id: 'rootfall-student', x: 38, y: 11, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootfall-kid', x: 8, y: 23, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootfall-gardener', x: 22, y: 24, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootfall-beekeeper', x: 36, y: 24, facing: 'left' },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});

/** The mending house (red roof, south of the street) and the store (blue roof, north of it), track WD-CANOPY. */
export const AREA = withServices(TOWN, { care: { x: 30, y: 18 }, store: { x: 30, y: 7 } });
