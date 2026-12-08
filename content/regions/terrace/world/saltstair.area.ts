/**
 * Saltstair (track R2): the harbour at the foot of the escarpment. The boat-hand's counter, where
 * the Reed Skiff is handed over, stands on the quay; the harbour water holds the water habitat. The
 * adaptive hall stands north-west of the road.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'saltstair',
  regionId: 'terrace',
  kind: 'town',
  name: 'Saltstair',
  climate: 'coast',
  legend: TERRACE_LEGEND,
  ground: [
    '##################____######################',
    '#.................____.....................#',
    '#.................____.....................#',
    '#.....LLLLLLLLLLLL____....HHHHHH.........#.#',
    '#.....LLLLLLLLLLLL____....HHHHHH...........#',
    '#.....LLLLLLLLLLLL____....HHHHHH...........#',
    '#.....LLLLLDLLLLLL____....HHHHHH...#.......#',
    '#..........__.....____.....................#',
    '#..........__.....____......#....HHHHH.....#',
    '#..HHHHH...__.....____...HHHHHH..HHHHH...#.#',
    '#..HHHHH...__.....____...HHHHHH..HHHHH.....#',
    '#..HHHHH...__.....____...HHHHHH..HHHHH.#...#',
    '#..HHHHH...__.....____.....................#',
    '#..........__.....____..k.kkkkk.....#......#',
    '#__________________________________________#',
    '#__________________________________________#',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '#qqqq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqq~#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '      rrrrrrrrrrrr        rrrrrr            ',
    '      rrrrrrrrrrrr        rrrrrr            ',
    '      rrrrrrrrrrrr        rrrrrr            ',
    '      rrrrrrrrrrrr        rrrrrr            ',
    '                                            ',
    '                                 rrrrr      ',
    '   rrrrr                 rrrrrr  rrrrr      ',
    '   rrrrr                 rrrrrr  rrrrr      ',
    '   rrrrr                 rrrrrr             ',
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
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    {
      id: 'hall-door',
      x: 11,
      y: 6,
      to: {
        areaId: 'saltstair-hall',
        warpId: 'entrance',
      },
      exit: 'down',
    },
  ],
  seams: [
    {
      edge: 'up',
      areaId: 'broken-aqueduct',
      offset: 0,
      range: [18, 22],
    },
  ],
  objects: [
    // Track NPC-REGION: a hidden find in the corner.
    pickup(42, 2, 'shore-orb', { hidden: true }),
    // Townsfolk (track ENTRY-terrace). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-terrace, `content/_lib/services.ts`).
    { kind: 'npc', id: 'net-mender', x: 8, y: 16, facing: 'down' },
    { kind: 'npc', id: 'pier-fisher', x: 40, y: 16, facing: 'down' },
    { kind: 'npc', id: 'salt-raker', x: 40, y: 4, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'youngster', x: 14, y: 8, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'ferry-captain', x: 39, y: 13, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'lake-watcher', x: 2, y: 2, facing: 'down', wander: { radius: 1 } },
    {
      kind: 'npc',
      id: 'boat-hand',
      x: 25,
      y: 13,
      facing: 'down',
    },
    {
      kind: 'item',
      id: 'skiff-rack',
      x: 27,
      y: 13,
      itemId: 'reed-skiff',
      via: 'npc',
    },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 19,
      y: 1,
      text: 'Saltstair.',
    },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 9,
      y: 7,
      text: 'Saltstair Hall: adaptive.',
    },
    {
      kind: 'sign',
      id: 'quay-sign',
      x: 23,
      y: 12,
      text: 'Boat-hand: reed skiffs.',
    },
  ],
  habitats: [
    {
      habitatId: 'harbour-water',
      rect: [5, 17, 33, 10],
    },
  ],
  spawn: {
    x: 20,
    y: 2,
    facing: 'down',
  },
});

/** The mending house and the store (track WD-terrace, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 3, y: 9 },
  store: { x: 33, y: 8 },
});
