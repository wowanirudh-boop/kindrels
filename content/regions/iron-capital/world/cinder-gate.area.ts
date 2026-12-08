/**
 * Cinder Gate (track ENTRY-iron-capital; layout track TOWNLIFE-iron-capital): the small, friendly
 * village at the foot of the lift, between the hub's Iron Capital arch and the Foundry Ward. Its
 * heart is the cinder spring, a steaming pool the village grew round; the road comes in by the
 * lift gantry, bends north round the spring and leaves south-east for the city. Clay roofs, an
 * L-shaped bakery, the old smith's forge with its ore, the lift crews' bunkhouse. Foundry Ward holds the region's first hall (metal), so the
 * player now arrives here first: the mending house (red roof, north-west, a short walk up from
 * the gate, with the healer inside), the store (blue roof, north-east), a notice board and the
 * people who meet travellers off the lift. No wild grass and no trainers. The road runs east
 * into the Foundry Ward.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'cinder-gate',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Cinder Gate',
  climate: 'hot',
  // Village roofs: weathered clay red-brown, not the city's slate.
  legend: { ...IRON_CAPITAL_LEGEND, '1': { tile: 'roof', color: 0x8a4a3a } },
  ground: [
    '################################',
    '###.........................####',
    '###.........BBBBB...........####',
    '###.........BBBBB..............#',
    '#...........BBBBB........BBBBB.#',
    '#........................BBBBB.#',
    '#.........................BBB..#',
    '#......._______________........#',
    '#.......__...........__........#',
    '#.......__.=i=====i=.__........#',
    '#C......__.==wwwww==.__...OO....',
    '#.......__.==wwwww==.__.........',
    'G_________.==wwwww==.__.........',
    '#..........==wwwww==.__________.',
    '#C.........=========............',
    '#.L........=i=====i=............',
    '#..BBBB.................BBBB...#',
    '#..BBBBBB...............BBBB...#',
    '#..BBBBBB..BBBB..BBBBB..BBBB...#',
    '#..........BBBB..BBBBB..BBBB...#',
    '####.......BBBB..............###',
    '####...............O.........###',
    '####.........................###',
    '################################',
  ],
  overhead: [
    '                                ',
    '                                ',
    '            11111               ',
    '            11111               ',
    '                         11111  ',
    '                          111   ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '   1111                 1111    ',
    '   111111               1111    ',
    '           1111  11111  1111    ',
    '           1111                 ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
  ],
  warps: [
    {
      id: 'hub-gate',
      x: 0,
      y: 12,
      exit: 'right',
      to: { areaId: 'campus', warpId: 'iron-capital-arch' },
    },
  ],
  seams: [{ edge: 'right', areaId: 'foundry-ward', offset: 3, range: [10, 15] }],
  gates: [
    {
      id: 'to-hub',
      x: 0,
      y: 12,
      to: { areaId: 'campus', warpId: 'iron-capital-arch' },
      leadsTo: 'hub',
      closedText: 'The gate opens once the travel desk has booked a journey to the Iron Capital.',
    },
  ],
  objects: [
    { kind: 'npc', id: 'cinder-carter', x: 24, y: 12, facing: 'down' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'cinder-tutor', x: 17, y: 8, facing: 'down' },
    { kind: 'npc', id: 'cinder-lift-keeper', x: 3, y: 14, facing: 'down' },
    { kind: 'npc', id: 'cinder-apothecary', x: 12, y: 21, facing: 'up' },
    { kind: 'npc', id: 'cinder-old-smith', x: 25, y: 20, facing: 'left' },
    pickup(27, 1, 'mending-salve', { qty: 2 }),
    {
      kind: 'sign',
      id: 'town-sign',
      x: 2,
      y: 10,
      text: 'Cinder Gate. Mending house: the red roof just north. Store: the blue roof.',
    },
    {
      kind: 'sign',
      id: 'notice-board',
      x: 15,
      y: 8,
      text: 'Ministry notice: draw night is coming. Every Kindrel in the city is in the lottery.',
    },
    {
      kind: 'sign',
      id: 'east-sign',
      x: 29,
      y: 10,
      text: 'East: Foundry Ward. First hall (metal). Smelter Road and wild Kindrels to its north.',
    },
    { kind: 'npc', id: 'gate-greeter', x: 4, y: 9, facing: 'down' },
    { kind: 'npc', id: 'cinder-porter', x: 10, y: 9, facing: 'down' },
    { kind: 'npc', id: 'cinder-notice-reader', x: 16, y: 9, facing: 'up' },
    { kind: 'npc', id: 'cinder-scout', x: 27, y: 9, facing: 'left' },
    { kind: 'npc', id: 'cinder-hall-fan', x: 28, y: 15, facing: 'left' },
    { kind: 'npc', id: 'cinder-baker', x: 9, y: 19, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'cinder-trainspotter', x: 16, y: 21, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'cinder-gran', x: 27, y: 21, facing: 'left', wander: { radius: 1 } },
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The mending house (red roof) and the store (blue roof): track WD-iron-capital, `content/_lib/services.ts`. */
export const AREA = withServices(TOWN, { care: { x: 3, y: 5 }, store: { x: 19, y: 2 } });
