/**
 * Ropehang (track R2): the bridge village on the gorge rim. The village lies west of the chasm; a
 * rope bridge (needs the Grapple Line) spans it to the east ledge and the geothermal gorge. The
 * air hall stands north of the main road.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'ropehang',
  regionId: 'terrace',
  kind: 'town',
  name: 'Ropehang',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: [
    '############################################',
    '#.............................XXXXXXXXXXXX.#',
    '#.............................XXXXXXXXXXXX.#',
    '#.......LLLLLLLLLL............XXXXXXXXXXXX.#',
    '#.......LLLLLLLLLL............XXXXXXXXXXXX.#',
    '#..HHHH.LLLLLLLLLL...HHHHH....XXXXXXXXXXXX.#',
    '#..HHHH.LLLLLDLLLL...HHHHH....XXXXXXXXXXXX.#',
    '#..HHHHT.....__......HHHHH.T..XXXXXXXXXXXX.#',
    '#..HHHH......__....T.HHHHH....XXXXXXXXXXXX.#',
    '#............__...............XXXXXXXXXXXX.#',
    '#............__.........MMM...XXXXXXXXXXXX.#',
    '#............__.........MMM...XXXXXXXXXXXX.#',
    '______________________________bbbbbbbbbbbb__',
    '______________________________bbbbbbbbbbbb__',
    '______________________________bbbbbbbbbbbb__',
    '______________________________XXXXXXXXXXXX.#',
    '#.............................XXXXXXXXXXXX.#',
    '#......................T......XXXXXXXXXXXX.#',
    '#..HHHHHH...........HHHHH.....XXXXXXXXXXXX.#',
    '#..HHHHHH..HHHHH....HHHHH.....XXXXXXXXXXXX.#',
    '#..HHHHHH..HHHHH....HHHHH.....XXXXXXXXXXXX.#',
    '#..HHHHHH..HHHHH....HHHHH.....XXXXXXXXXXXX.#',
    '#..........HHHHH...T...T......XXXXXXXXXXXX.#',
    '#......T................T.....XXXXXXXXXXXX.#',
    '#.............................XXXXXXXXXXXX.#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '        rrrrrrrrrr                          ',
    '        rrrrrrrrrr                          ',
    '   rrrr rrrrrrrrrr   rrrrr                  ',
    '   rrrr rrrrrrrrrr   rrrrr                  ',
    '   rrrr              rrrrr                  ',
    '   rrrr                                     ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '   rrrrrr           rrrrr                   ',
    '   rrrrrr  rrrrr    rrrrr                   ',
    '   rrrrrr  rrrrr    rrrrr                   ',
    '   rrrrrr  rrrrr                            ',
    '           rrrrr                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    {
      id: 'hall-door',
      x: 13,
      y: 6,
      to: {
        areaId: 'ropehang-hall',
        warpId: 'entrance',
      },
      exit: 'down',
    },
  ],
  seams: [
    {
      edge: 'left',
      areaId: 'mistcloister',
      offset: 2,
      range: [12, 16],
    },
    {
      edge: 'right',
      areaId: 'cinder-gorge',
      offset: 2,
      range: [12, 15],
    },
  ],
  objects: [
    // Track NPC-REGION: a gift and a hidden find in the corner.
    { kind: 'npc', id: 'charm-seller', x: 15, y: 16, facing: 'down' },
    pickup(1, 24, 'deep-salve', { hidden: true }),
    // Townsfolk (track ENTRY-terrace). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-terrace, `content/_lib/services.ts`).
    { kind: 'npc', id: 'rope-maker', x: 5, y: 10, facing: 'down' },
    { kind: 'npc', id: 'bridge-runner', x: 18, y: 10, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'goat-herder', x: 9, y: 16, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'wind-reader', x: 28, y: 9, facing: 'right' },
    { kind: 'npc', id: 'spring-keeper', x: 27, y: 10, facing: 'left' },
    { kind: 'npc', id: 'basket-weaver', x: 28, y: 23, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'retired-warden', x: 10, y: 23, facing: 'up' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 12,
      text: 'Ropehang.',
    },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 11,
      y: 7,
      text: 'Ropehang Hall: air.',
    },
    {
      kind: 'sign',
      id: 'bridge-sign',
      x: 29,
      y: 11,
      text: 'Rope bridge: a grapple line is needed.',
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
  care: { x: 21, y: 5 },
  store: { x: 20, y: 18, sign: { x: 21, y: 22 } },
});
