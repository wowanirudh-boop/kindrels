/**
 * Mossgate (track ENTRY-canopy; layout track TOWNLIFE-canopy): the gate village where the hub's
 * south arch opens, west of Rootfall. Its idea: a village green around the moss pond. The trail
 * comes through two fallen gate stones from the builders' time, meets a lane that rings the pond,
 * and leaves east for Rootfall; the cottages face the pond, with the weavers' longhouse north of
 * the ring and the bird-watch platform beside it (empty this year: the migration is late). A
 * friendly first stop with no hall and no wild grass. The mending house stands right by the arch;
 * the store looks over the pond from the east lane.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { townLegend, withRoofs } from './townkit';

const GROUND = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T..T....T....HHHHHH...+++....T...T',
  'T............HHHHHH...+++........T',
  'T....T.......HHHHHH....+...T.....T',
  'T........_________________...T...T',
  'T........_...............HHH.....T',
  'T........_...T......T....HHH.....T',
  'T........_...~~~~~~~~~..._.......T',
  'T........_..~~~~~~~~~~~.._.......T',
  'T........_..~~~~~~~~~~~.._...T...T',
  'TU......._.~~~~~~U~~~~~~._.......T',
  'Tuu......_.~~~~~~~~~~~~~._......__',
  'g_________.~~~~~~~~~~~~~._________',
  'Tuu......_.~~~~~~~~~~~~~._......__',
  'TU......._..~~~~~~~~~~~.._.......T',
  'T........_..~~~~~~~~~~~.._.......T',
  'T.HHHH..._...~~~~~~~~~..._.......T',
  'T.HHHH..._...U.......U..._.......T',
  'T.HHHH..._..............._.......T',
  'T........_________________.......T',
  'T....T.........T.........T.....T.T',
  'T..........HHHH....HHHHH.........T',
  'T.T........HHHH....HHHHH......T..T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];

const TOWN = defineArea({
  id: 'mossgate',
  regionId: 'canopy',
  kind: 'town',
  name: 'Mossgate',
  climate: 'forest',
  // Moss-green leaf roofs over pale wattle walls.
  legend: townLegend({ house: 'house', houseColor: 0xc8b890, roofColor: 0x5a8a3a }),
  ground: GROUND,
  overhead: withRoofs(GROUND),
  warps: [{ id: 'hub-gate', x: 0, y: 12, to: { areaId: 'campus', warpId: 'canopy-arch' }, exit: 'right' }],
  seams: [{ edge: 'right', areaId: 'rootfall', offset: 3, range: [11, 14] }],
  gates: [{ id: 'to-hub', x: 0, y: 12, to: { areaId: 'campus', warpId: 'canopy-arch' }, leadsTo: 'hub' }],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    { kind: 'npc', id: 'mossgate-herbalist', x: 11, y: 17, facing: 'up' },
    { kind: 'npc', id: 'mossgate-orbmaker', x: 28, y: 20, facing: 'up' },
    { kind: 'npc', id: 'mossgate-tinker', x: 16, y: 5, facing: 'down' },
    { kind: 'npc', id: 'mossgate-coach', x: 7, y: 15, facing: 'right' },
    pickup(32, 1, 'clearwater-drops', { hidden: true }),
    // The gate ranger: meets the player on the first visit (the region intro), then keeps watch.
    { kind: 'npc', id: 'ranger-fenn', x: 3, y: 10, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 14, text: 'Mossgate: the gate of the Canopy Ruins.' },
    {
      kind: 'sign',
      id: 'gate-stones-sign',
      x: 2,
      y: 9,
      text: 'The gate stones. The builders set them here before the trees grew.',
    },
    {
      kind: 'sign',
      id: 'east-sign',
      x: 30,
      y: 10,
      text: 'East: Rootfall. Its hall uses Bug and Grass types.',
    },
    { kind: 'sign', id: 'pond-sign', x: 12, y: 18, text: 'Moss pond. The frogs sing at dusk.' },
    {
      kind: 'sign',
      id: 'watch-sign',
      x: 21,
      y: 3,
      text: 'Bird-watch platform. Count posted daily. Today: none.',
    },
    // Village folk.
    { kind: 'npc', id: 'mossgate-courier', x: 8, y: 11, facing: 'right' },
    { kind: 'npc', id: 'mossgate-kid', x: 23, y: 2, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'mossgate-fisher', x: 11, y: 15, facing: 'right' },
    { kind: 'npc', id: 'mossgate-weaver', x: 15, y: 4, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'mossgate-elder', x: 18, y: 18, facing: 'up' },
    { kind: 'npc', id: 'mossgate-hiker', x: 28, y: 9, facing: 'left' },
    { kind: 'npc', id: 'mossgate-gardener', x: 21, y: 20, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 1, y: 12, facing: 'right' },
});

/**
 * The mending house and the store (`content/_lib/services.ts`). The mending house is the first
 * building past the gate stones, its door four steps from the arch; the store stands on the east
 * lane, looking over the pond.
 */
export const AREA = withServices(TOWN, {
  care: { x: 2, y: 5 },
  store: { x: 27, y: 14 },
});
