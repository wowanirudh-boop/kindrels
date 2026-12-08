/**
 * Canyonmouth (track R3): the town where the dunes end and the slot canyon begins. The guide's
 * counter hands over the Grapple Line. Canyonmouth Hall (rock and terra) stands on the north side.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'canyonmouth',
  regionId: 'starwell',
  kind: 'town',
  name: 'Canyonmouth',
  climate: 'arid',
  legend: STARWELL_LEGEND,
  ground: [
    '########################################',
    '#......................................#',
    '#...................WWWWWWWW...........#',
    '#...................WWWWWWWW...........#',
    '#.......HHHHHH......WWWWWWWW..HHHHHH...#',
    '#.......HHHHHH......WWWWWWWW..HHHHHH...#',
    '#.......HHHHHH......WWWDWWWW..HHHHHH...#',
    '#.......HHHHHH.........................#',
    '#......................................#',
    '#......................................#',
    '#......................................#',
    '........................................',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    '........................................',
    '........................................',
    '#..HHHHHH.kkkkkk.......................#',
    '#..HHHHHH.........HHHHH.......HHHHH....#',
    '#..HHHHHH.........HHHHH.......HHHHH....#',
    '#..HHHHHH.........HHHHH.......HHHHH....#',
    '#.................kk.kk.......HHHHH....#',
    '#..##..................................#',
    '#..#..__________.......................#',
    '#....._.....##.........................#',
    '#...##_........#.......................#',
    '#......................................#',
    '########################################',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                    RRRRRRRR            ',
    '                    RRRRRRRR            ',
    '        RRRRRR      RRRRRRRR  RRRRRR    ',
    '        RRRRRR      RRRRRRRR  RRRRRR    ',
    '        RRRRRR                          ',
    '        RRRRRR                          ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   RRRRRR                               ',
    '   RRRRRR                               ',
    '   RRRRRR                               ',
    '   RRRRRR                               ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 23, y: 6, to: { areaId: 'canyonmouth-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'glass-dunes', offset: 0, range: [11, 17] },
    { edge: 'right', areaId: 'slot-canyon', offset: 0, range: [11, 17] },
  ],
  objects: [
    { kind: 'item', id: 'grapple-crate', x: 14, y: 18, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'canyon-guide', x: 12, y: 18, facing: 'up' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 11,
      text: 'Canyonmouth. Canyonmouth Hall: east along the street.',
    },
    { kind: 'sign', id: 'guide-sign', x: 11, y: 16, text: 'Guide: grapple lines for the slot canyon.' },
    { kind: 'sign', id: 'hall-sign', x: 21, y: 7, text: 'Canyonmouth Hall: rock and terra.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'yard-sign',
      x: 7,
      y: 22,
      text: 'Rockfall yard: the stones the red wall shed this month.',
    },
    { kind: 'npc', id: 'boulder-digger', x: 10, y: 24, facing: 'up' },
    { kind: 'npc', id: 'climber-kid', x: 16, y: 16, facing: 'left', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'hall-porter', x: 25, y: 8, facing: 'down' },
    { kind: 'npc', id: 'rock-carver', x: 5, y: 9, facing: 'down' },
    { kind: 'npc', id: 'canyon-cook', x: 26, y: 18, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'weary-traveller', x: 34, y: 9, facing: 'left', wander: { radius: 2 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    pickup(1, 1, 'stamina-draught', { hidden: true }),
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 30, y: 18 }, store: { x: 18, y: 18 } });
