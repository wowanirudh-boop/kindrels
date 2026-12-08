/**
 * Prayer-flag Ridge (track R2): a long crest strung with prayer flags (landmark). The way north
 * to the cloud forest and the way east to the icefall pass each start with a cliff band that needs
 * the Grapple Line; the lower ridge is open.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'prayer-flag-ridge',
  regionId: 'terrace',
  kind: 'route',
  name: 'Prayer-flag Ridge',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: [
    '##########################____##########################',
    '#...T.....................____..T...........CC.........#',
    '#..........................__...............CC.........#',
    '#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#',
    '#CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC#',
    '#..........................__..T..........T.CC.........#',
    '##.........................__#......T.......CC.........#',
    '#...,,,,,,,,,,,,,,.........__...............CC.#.......#',
    '#...,,,,,,,,,,,,,,.........__...............CC........__',
    '#...,,,,,,,,,,,,,,.........__...............CC........__',
    '#...,,,,,,,,,,,,,,........._________________CC__________',
    '#...,,,,,,,,,,,,,,...#....._________________CC__________',
    '#...,,,,,,,,,,,,,,.........__...............CC.........#',
    '#..........................__...............CC.........#',
    '#..........................__...,,,,,,,,,,..CC.#.......#',
    '#..........................__...,,,,,,,,,,..CC.........#',
    '#...Y..Y..Y..Y..Y..Y..Y.#Y.__..Y,,Y,,Y,,Y,..CC.........#',
    '#.....#.#...T..............__...,,,,,,,,,,..CC.........#',
    '#........#.................__.T.,,,,,,,,,,..CC.........#',
    '#..........................__...............CC.........#',
    '__.........................__...............CC.........#',
    '_____________________________.....#.........CC.........#',
    '_____________________________..#........#...CC.........#',
    '__................#....T.................T..CC.........#',
    '#...,,,,,,,,,,,,,,,,..........,,,,,,,,,,,,..CC.........#',
    '#...,,,,,,,,,,,,,,,,..........,,,,,,,,,,,,..CC.........#',
    '#...,,,,,,,,,,,,,,,,......T...,,,,,,,,,,,,..CC.........#',
    '#...,,,,,,,,,,,,,,,,..........,,,,,,,,,,,,..CC.........#',
    '#...,,,,,,,,,,,,,,,,.#........,,,,,,,,,,,,..CC.........#',
    '#...........................................CC.........#',
    '#.........................#.................CC.......#.#',
    '########################################################',
  ],
  seams: [
    {
      edge: 'left',
      areaId: 'barley-terraces',
      offset: -6,
      range: [20, 24],
    },
    {
      edge: 'up',
      areaId: 'cloudwood',
      offset: -6,
      range: [26, 30],
    },
    {
      edge: 'right',
      areaId: 'icefall-pass',
      offset: 28,
      range: [8, 12],
    },
  ],
  objects: [
    // Track NPC-REGION: the side quest's flag tender, and pickups.
    { kind: 'npc', id: 'flag-tender', x: 8, y: 13, facing: 'down' },
    pickup(2, 29, 'clearwater-drops'),
    pickup(54, 1, 'stamina-draught', { hidden: true }),
    // Services, townsfolk and travellers (track ENTRY-terrace).
    { kind: 'npc', id: 'pilgrim', x: 10, y: 19, facing: 'down' },
    { kind: 'npc', id: 'kite-flyer', x: 36, y: 21, facing: 'left' },
    // Track TOWNLIFE-terrace: a visiting scholar measuring the wind (the doctor's lens makers).
    { kind: 'npc', id: 'lens-scholar', x: 48, y: 12, facing: 'left' },
    {
      kind: 'sign',
      id: 'route-sign',
      x: 3,
      y: 20,
      text: 'Prayer-flag Ridge. Cliffs ahead need a grapple line.',
    },
  ],
  habitats: [
    {
      habitatId: 'ridge-flags',
      rect: [4, 7, 14, 6],
    },
    {
      habitatId: 'ridge-flags',
      rect: [32, 14, 10, 5],
    },
    {
      habitatId: 'ridge-flags',
      rect: [4, 24, 16, 5],
    },
    {
      habitatId: 'ridge-flags',
      rect: [30, 24, 12, 5],
    },
  ],
  spawn: {
    x: 2,
    y: 21,
    facing: 'right',
  },
});
