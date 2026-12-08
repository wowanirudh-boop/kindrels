/**
 * Stepvale (track R2; world-regions draft §9): the valley town on the lowest terrace, with the
 * first hall. Its west road comes in from Barleygate, the gate village where the region gate from
 * the hub opens (track ENTRY-terrace); the mending house (red roof) stands north-west of the
 * square, the store (blue roof) south-east. The rope-warden's counter, where the Grapple Line is
 * handed over, stands south-east of the crossroads; the first hall (endurance) lies north. The
 * east road runs into Barley Terraces, the south road down the escarpment.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'stepvale',
  regionId: 'terrace',
  kind: 'town',
  name: 'Stepvale',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: [
    '############################################',
    '#.....................T....................#',
    '#.............LLLLLLLLLLLLLL..........T....#',
    '#T..HHHHH.....LLLLLLLLLLLLLL....HHHHHH.....#',
    '#..THHHHH...T.LLLLLLLLLLLLLL.T..HHHHHH.....#',
    '#...HHHHH.....LLLLLLLDLLLLLL....HHHHHH.....#',
    '#...HHHHH............__.........HHHHHH.....#',
    '#....................__..............T.....#',
    '#.T..................__....................#',
    '#..............T.....__....................#',
    '#.......T............__.................T..#',
    '#....................__....................#',
    '#.......Y..Y..Y......__......Y...Y.T......__',
    '____________________________________________',
    '____________________________________________',
    '#........T........____....................__',
    '#.................____...........T.........#',
    '#.................____..k.kkkkk.........T..#',
    '#...HHHHHH..T.....____T.HHHHHHH.T..........#',
    '#...HHHHHH..HHHH..____..HHHHHHH...HHHHH....#',
    '#...HHHHHH..HHHH..____..HHHHHHH...HHHHH..T.#',
    '#...HHHHHH..HHHH..____.....T......HHHHH....#',
    '#...........HHHH..____............HHHHH....#',
    '#........T........____.....................#',
    '#.................____..........T......T..T#',
    '#.................____.....................#',
    '#.................____...T....T............#',
    '##################____######################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '              rrrrrrrrrrrrrr                ',
    '    rrrrr     rrrrrrrrrrrrrr    rrrrrr      ',
    '    rrrrr     rrrrrrrrrrrrrr    rrrrrr      ',
    '    rrrrr     rrrrrrrrrrrrrr    rrrrrr      ',
    '                                rrrrrr      ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '    rrrrrr              rrrrrrr             ',
    '    rrrrrr  rrrr        rrrrrrr   rrrrr     ',
    '    rrrrrr  rrrr        rrrrrrr   rrrrr     ',
    '    rrrrrr  rrrr                  rrrrr     ',
    '            rrrr                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    {
      id: 'hall-door',
      x: 21,
      y: 5,
      to: {
        areaId: 'stepvale-hall',
        warpId: 'entrance',
      },
      exit: 'down',
    },
  ],
  seams: [
    // The west road from Barleygate, the gate village (track ENTRY-terrace).
    { edge: 'left', areaId: 'barleygate', offset: -3, range: [13, 15] },
    {
      edge: 'right',
      areaId: 'barley-terraces',
      offset: 0,
      range: [12, 16],
    },
    {
      edge: 'down',
      areaId: 'broken-aqueduct',
      offset: 0,
      range: [18, 22],
    },
  ],
  objects: [
    // Track NPC-REGION: the crest gift and a hidden find in the corner.
    { kind: 'npc', id: 'harvest-elder', x: 30, y: 10, facing: 'down' },
    pickup(42, 1, 'field-orb', { qty: 2, hidden: true }),
    // Townsfolk (track ENTRY-terrace). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-terrace, `content/_lib/services.ts`).
    { kind: 'npc', id: 'barley-farmer', x: 11, y: 11, facing: 'down' },
    { kind: 'npc', id: 'flag-weaver', x: 17, y: 11, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'old-climber', x: 38, y: 10, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'youngster', x: 28, y: 8, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'hall-watcher', x: 24, y: 7, facing: 'up' },
    { kind: 'npc', id: 'miller', x: 8, y: 23, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'granny-oda', x: 37, y: 24, facing: 'left' },
    {
      kind: 'npc',
      id: 'rope-warden',
      x: 25,
      y: 17,
      facing: 'down',
    },
    {
      kind: 'item',
      id: 'grapple-rack',
      x: 27,
      y: 17,
      itemId: 'grapple-line',
      via: 'npc',
    },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 12,
      text: 'Stepvale. Stepvale Hall: east along the main street.',
    },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 19,
      y: 6,
      text: 'Stepvale Hall: endurance.',
    },
    {
      kind: 'sign',
      id: 'shop-sign',
      x: 24,
      y: 16,
      text: 'Rope-warden: grapple lines.',
    },
  ],
  spawn: {
    x: 2,
    y: 13,
    facing: 'right',
  },
});

/** The mending house and the store (track WD-terrace, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 4, y: 3 },
  store: { x: 34, y: 19 },
});
