/**
 * Reefmouth (track R5; layout track TOWNLIFE-canopy): the harbour at the river mouth. Its idea:
 * a town that faces the water. The road from the aqueduct drops onto the quay, built of the old
 * aqueduct's stones, and wooden piers run out into the river with stilt houses beside them; the
 * boatwright works at the end of the long middle pier, where the skiffs tie up. Behind the quay
 * the dune hill rises, with sand-walled houses and the north road winding up into the scrub; the
 * stealth and status hall stands on the hill's east shoulder, over the road to the reef. The boathouse, where the changed skiff-pullers rest by
 * the stove, opens onto the quay. The road east climbs to the reef.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { HOME_DOOR } from './rooms';
import { townLegend } from './townkit';

const GROUND = [
  'TTTTTTTT____TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'Tqqqqqqq____qqqqqqqqqqqqqqqqqqqqqqqqqqqqTqqT',
  'Tqhhhhqq____qqqqqqqqqqqqqhhhhhhqqqhhhhhqqqqT',
  'Tqhhhhqq_____qqqqqTqqqqqqhhhhhhqqqhhhhhqqqqT',
  'Tqhhhhqqq_____qqqqqqqqqqqhhhhhhqqqhhhhhqqTqT',
  'Tqqqqqqqqq___T_qqqq;;qqqqqqqqqqqqqqqqqqqqqqT',
  'Tqqqqq;;qqq_____qqqqqqqqqqq___qqqqqqqqq;;qqT',
  'TqqqTqqqqqqq_____qqqqqqqqqq___qqqqLLLLLLLLqT',
  'TTqqqqqqqqqqq__________________qqqLLLLLLLLTT',
  'TqqTqqqqTqqqqq_________________qqqLLLLLLLLqT',
  '______qqqqqqqqqqqqqqq___qqqqqqqqqqLLLDLLLL__',
  '______qqqqqqqqqqqqqqq___qqqqqqqqqqqqqq______',
  '________qqqqqqqqqqqqT___qqTqqHHHHHHq________',
  '__________qqqqqqqqqqq___qqqqqHHHHHH_________',
  'Tqqq_______qqqqqqqqqq___qqqqqHHDHHH_____qqqT',
  'TaAaaa_____aaaaaaAaaaaaaaaaaaaaaaa____aaaAaT',
  'TaAaaaaa___aaaaaaaaaaaaaaaaaAaaaaa___aaaaAaT',
  '~~~~~~~~~++~~~~~~~+++~~~~~~~++~~~~~~~++~~~~~',
  '~~~~~~~~~++~~~~~~~+++~~~~~~~++HHHH~~~++~~~~~',
  '~~~~HHHH~++HHHH~~~+++~~~~~~~++HHHH~~~++HHHH~',
  '~~~~HHHH~++HHHH~~~+++~~~~~~~++HHHH~~~++HHHH~',
  '~~~~~~~~~++HHHH~~~+++~~~~~~~++~~~~~~~++HHHH~',
  '~~~~~~~~~++~~~~~~~+++~~~~~~~~~~~~~~~~++~~~~~',
  '~~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~++~~~~~',
  '~~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '############################################',
];

const TOWN = defineArea({
  id: 'reefmouth',
  regionId: 'canopy',
  kind: 'town',
  name: 'Reefmouth',
  climate: 'coast',
  // Stilt houses with reed-thatch roofs over the water; sand-walled houses on the dune hill.
  legend: townLegend({
    house: 'stilt-house',
    houseColor: 0x9a8a6a,
    house2: 'adobe-house',
    house2Color: 0xd8c8a0,
    roofColor: 0xc8a860,
  }),
  ground: GROUND,
  elevation: [
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '...................111111111................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
    '............................................',
  ],
  warps: [
    { id: 'hall-door', x: 37, y: 10, to: { areaId: 'reefmouth-hall', warpId: 'entrance' }, exit: 'down' },
    { id: HOME_DOOR, x: 31, y: 14, to: { areaId: 'reefmouth-boathouse', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'aqueduct-run', offset: -7, range: [10, 14] },
    { edge: 'right', areaId: 'reef-shallows', offset: 2, range: [10, 14] },
    { edge: 'up', areaId: 'scrubreach', offset: 32, range: [8, 12] },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    pickup(42, 1, 'shore-orb', { qty: 2, hidden: true }),
    { kind: 'item', id: 'rack-skiff', x: 20, y: 23, itemId: 'reed-skiff', via: 'npc' },
    { kind: 'npc', id: 'reefmouth-boatwright', x: 19, y: 23, facing: 'up' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 6,
      y: 11,
      text: 'Reefmouth. The quay, the piers and the river mouth.',
    },
    { kind: 'sign', id: 'hall-sign', x: 35, y: 11, text: 'Reefmouth Hall: stealth and status.' },
    { kind: 'sign', id: 'boat-sign', x: 18, y: 22, text: 'Boatwright: skiffs for the river and the reef.' },
    {
      kind: 'sign',
      id: 'quay-sign',
      x: 12,
      y: 15,
      text: 'The quay. Its stones came down the river from the old aqueduct.',
    },
    { kind: 'sign', id: 'boathouse-sign', x: 33, y: 15, text: 'Boathouse. Crew and pullers only, mostly.' },
    // Townsfolk (track ENTRY-canopy). The mending house and the store are stamped on below.
    { kind: 'npc', id: 'reefmouth-fisher', x: 9, y: 21, facing: 'down' },
    { kind: 'npc', id: 'reefmouth-netmender', x: 14, y: 16, facing: 'up' },
    { kind: 'npc', id: 'reefmouth-cook', x: 6, y: 16, facing: 'up' },
    { kind: 'npc', id: 'reefmouth-kid', x: 24, y: 16, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'reefmouth-sailor', x: 29, y: 19, facing: 'up' },
    { kind: 'npc', id: 'reefmouth-elder', x: 40, y: 2, facing: 'down', wander: { radius: 1 } },
  ],
  spawn: { x: 2, y: 11, facing: 'right' },
});

/** The mending house where the west road meets the quay; the store beside the lane to the hall. */
export const AREA = withServices(TOWN, { care: { x: 15, y: 10 }, store: { x: 24, y: 10 } });
