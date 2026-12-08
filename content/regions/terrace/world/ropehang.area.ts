/**
 * Ropehang (track R2; redrawn by track TOWNLIFE-terrace): the bridge village clinging to the
 * west rim of the gorge. The rim is ragged, and the village hangs off it: plank walkways run
 * out over the drop to two stilt houses (the old bridge warden's, north, and the basket
 * platform, south) and to the wind reader's lookout. The great rope bridge crosses east to the
 * Cinder Gorge. On the high rock north of the road stand the hot spring, the herders'
 * cottages, the rope works with its rope walk and the mending house (red roof) by the
 * bridgehead; south of the road, below the rim, the store (blue roof) and the hall (air), whose
 * door faces south into the gorge wind, reached by the path round its east side.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor, roofsOver, serviceDoors } from './build';
import { TERRACE_LEGEND } from './legend';

const GROUND = [
  '############################################',
  '#.......................XXXXXXXXXXXXXXXXXX.#',
  '#.............GGGGGG.T.XXXXXXjjjjXXXXXXXXX.#',
  '#.pMMMM.......GGGGGG...XXXXXXjjjjXXXXXXXXX.#',
  '#..MMMMp......GGDGGG..XXXXXXXjDjjXXXXXXXXX.#',
  '#.....................qqqqqqqqqqXXXXXXXXXX.#',
  '#.............FFF.FFFXXXXXXXXXXXXXXXXXXXXX.#',
  '#.HHHH..jjjj..........XXXXXXXXXXXXXXXXXXXX.#',
  '#.HHHH..jjjj...........qqqqqXXXXXXXXXXXXXX.#',
  '#.......jjjj..RRRRR...TXXXXXXXXXXXXXXXXXXX.#',
  '#T............RRRRR.....XXXXXXXXXXXXXXXXXX.#',
  '#.............RR!RR......XXXXXXXXXXXXXXXXX.#',
  '__________________________bbbbbbbbbbbbbbbb__',
  '__________________________bbbbbbbbbbbbbbbb__',
  '__________________________bbbbbbbbbbbbbbbb__',
  '__________________________XXXXXXXXXXXXXXXX.#',
  '#T.........._...........XXXXXXXjjjjXXXXXXX.#',
  '#..........._...EEEE..XXXXXXXXXjjjjXXXXXXX.#',
  '#.LLLLLLLLLL_...EEEE.XXXXXXXXXXjjjjXXXXXXX.#',
  '#.LLLLLLLLLL_...E!EE.qqqqqqqqqqqqqXXXXXXXX.#',
  '#.LLLLLLLLLL_.........XXXXXXXXXXXXXXXXXXXX.#',
  '#.LLLLLLLLLL_..........XXXXXXXXXXXXXXXXXXX.#',
  '#.LLLLLDLLLL_..HHHH.....XXXXXXXXXXXXXXXXXX.#',
  '#......______..HHHH......XXXXXXXXXXXXXXXXX.#',
  '#...........T.......T.....XXXXXXXXXXXXXXXX.#',
  '############################################',
];

const services = serviceDoors({ id: 'ropehang', name: 'Ropehang' }, { x: 16, y: 11 }, { x: 17, y: 19 });

const TOWN: AreaSource = {
  id: 'ropehang',
  regionId: 'terrace',
  kind: 'town',
  name: 'Ropehang',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: GROUND,
  overhead: roofsOver(GROUND),
  warps: [
    { id: 'hall-door', x: 7, y: 22, to: { areaId: 'ropehang-hall', warpId: 'entrance' }, exit: 'down' },
    ...services.warps,
    homeDoor('ropeworks-door', 16, 4, 'ropehang-rope-works'),
    homeDoor('warden-door', 30, 4, 'ropehang-warden-house'),
  ],
  seams: [
    { edge: 'left', areaId: 'mistcloister', offset: 2, range: [12, 16] },
    { edge: 'right', areaId: 'cinder-gorge', offset: 2, range: [12, 15] },
  ],
  objects: [
    ...services.signs,
    // Track NPC-REGION: a gift and a hidden find in the corner.
    { kind: 'npc', id: 'charm-seller', x: 10, y: 16, facing: 'down' },
    pickup(1, 24, 'deep-salve', { hidden: true }),
    // Townsfolk. Retired warden Holt lives in his stilt house now (`ropehang-warden-house.area.ts`).
    { kind: 'npc', id: 'rope-maker', x: 18, y: 7, facing: 'up' },
    { kind: 'npc', id: 'bridge-runner', x: 23, y: 11, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'goat-herder', x: 5, y: 9, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'wind-reader', x: 27, y: 8, facing: 'right' },
    { kind: 'npc', id: 'spring-keeper', x: 7, y: 5, facing: 'up' },
    { kind: 'npc', id: 'basket-weaver', x: 33, y: 19, facing: 'up' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 11, text: 'Ropehang. Hold the rail.' },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 6,
      y: 23,
      text: 'Ropehang Hall: air. The door faces the gorge wind.',
    },
    { kind: 'sign', id: 'bridge-sign', x: 24, y: 11, text: 'Rope bridge: a grapple line is needed.' },
    {
      kind: 'sign',
      id: 'ropeworks-sign',
      x: 13,
      y: 5,
      text: 'Rope works. Every bridge strand is made here.',
    },
    { kind: 'sign', id: 'basket-sign', x: 21, y: 20, text: 'Basket platform. Goats, grain and grannies.' },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
};

export const AREA = defineArea(TOWN);
