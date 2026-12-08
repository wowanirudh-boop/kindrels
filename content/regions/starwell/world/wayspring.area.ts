/**
 * Wayspring (track ENTRY-starwell): the gate village between the hub's south-west arch and Oasis
 * Rest. A small, friendly first stop with no hall: a mending house (red roof) a few steps
 * up the road from the arch, in view on arrival, a store (blue roof), and the gate warden who
 * meets new arrivals (the region intro, `STARWELL_INTRO` in `./scripts.ts`). No wild grass.
 *
 * Layout (track TOWNLIFE-starwell): a caravanserai. The road runs from the arch through a walled
 * courtyard and out of its east gate to Oasis Rest. In the courtyard the way spring sits in its
 * basin, with the dry stone channel that used to carry its overflow east; the spring keeper's
 * house is built into the north wall, the store and the market stalls into the south half, and
 * the drovers keep their pen outside the south gate.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'wayspring',
  regionId: 'starwell',
  kind: 'town',
  name: 'Wayspring',
  climate: 'arid',
  legend: STARWELL_LEGEND,
  ground: [
    '################################',
    '#..............................#',
    '#.Y....Y....................Y..#',
    '#........CCCCCCCCCCCCCCCCC.....#',
    '#........CHHHHHpppppHHHHHC.....#',
    '#........CHHHHHpppppHHHHHC.....#',
    '#........CHHDHHpppppHHHHHC.....#',
    '#........CpppppppppppppppC.....#',
    '#........Cpppp~~~~~ppppppC.....#',
    '#........Cpppp~~Z~~+++++pC.....#',
    '#........Cpppp~~~~~ppppppC.....#',
    '#........CKpppppppppppppKC.....#',
    '#_______________________________',
    'y_______________________________',
    '#_______________________________',
    '#........CKpppppppppppppKC.....#',
    '#........CpppppppppppppppC.....#',
    '#........CpppppppppppppppC.....#',
    '#........CpppppppppppkkkpC.....#',
    '#........CpppppppppppppppC.....#',
    '#........CpppppppppHHHHHHC.....#',
    '#........CpppppppppHHHHHHC.....#',
    '#........CpppppppppHHHHHHC.....#',
    '#........CCCCCCCppCCCCCCCC.....#',
    '#.Y..................EEEEEEEEE.#',
    '#...........Y................E.#',
    '#....Y.......................E.#',
    '################################',
  ],
  overhead: [
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '          RRRRR     RRRRR       ',
    '          RRRRR     RRRRR       ',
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
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                   RRRRRR       ',
    '                   RRRRRR       ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
  ],
  warps: [
    { id: 'hub-gate', x: 0, y: 13, to: { areaId: 'campus', warpId: 'starwell-arch' }, exit: 'right' },
    // The spring keeper's house, built into the courtyard's north wall (track TOWNLIFE-starwell).
    {
      id: 'spring-house-door',
      x: 12,
      y: 6,
      to: { areaId: 'wayspring-spring-house', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [{ edge: 'right', areaId: 'oasis-rest', offset: 0, range: [12, 15] }],
  gates: [{ id: 'to-hub', x: 0, y: 13, to: { areaId: 'campus', warpId: 'starwell-arch' }, leadsTo: 'hub' }],
  objects: [
    // The gate warden: the region intro, then a short reminder.
    { kind: 'npc', id: 'gate-warden', x: 2, y: 11, facing: 'down' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 4,
      y: 11,
      text: 'Wayspring. Oasis Rest is just east along the road.',
    },
    {
      kind: 'sign',
      id: 'waymark-sign',
      x: 29,
      y: 11,
      text: 'East: Oasis Rest, then the Glass Dunes and Canyonmouth (first hall).',
    },
    { kind: 'sign', id: 'spring-sign', x: 13, y: 7, text: 'The way spring. Drink, rest, go on.' },
    // Townsfolk.
    { kind: 'npc', id: 'spring-tender', x: 15, y: 7, facing: 'down' },
    { kind: 'npc', id: 'water-carrier', x: 24, y: 7, facing: 'down' },
    { kind: 'npc', id: 'gate-scout', x: 10, y: 9, facing: 'down' },
    { kind: 'npc', id: 'young-challenger', x: 26, y: 10, facing: 'left' },
    { kind: 'npc', id: 'fruit-seller', x: 22, y: 17, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'rug-weaver', x: 14, y: 20, facing: 'down' },
    { kind: 'npc', id: 'old-drover', x: 25, y: 26, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'spring-kid', x: 15, y: 25, facing: 'left', wander: { radius: 2 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'orb-giver', x: 9, y: 24, facing: 'right' },
    { kind: 'npc', id: 'held-tutor', x: 20, y: 8, facing: 'down' },
    { kind: 'npc', id: 'draught-giver', x: 27, y: 16, facing: 'down' },
    pickup(30, 26, 'field-orb', { qty: 2 }),
    // TOWNLIFE-starwell: the spring keeper's quest (`./quests.ts`).
    { kind: 'npc', id: 'spring-keeper', x: 19, y: 8, facing: 'left' },
  ],
  spawn: { x: 1, y: 13, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 6 }, store: { x: 10, y: 16 } });
