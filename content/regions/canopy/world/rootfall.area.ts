/**
 * Rootfall (track R5; layout track TOWNLIFE-canopy): the forest town at the foot of the Great
 * Root, a knot of giant trees older than the ruins, ringed by the builders' footings. Its idea:
 * one street that climbs over the root's shoulder. It comes in from Mossgate in the west, climbs
 * the root's west flank, runs along the top past the Bug and Grass hall on the root shelf, and
 * comes down the east flank to Fernroot Trail. A side lane drops south, under the root, to the
 * honey meadow, where the hives and the honey house stand (the hall master's swarm comes from
 * here). Homes of ruin stone are built into the root's edge; timber homes line the street.
 * The ranger's rack (the Grapple Line) is by the west gate.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { HOME_DOOR } from './rooms';
import { townLegend, withRoofs } from './townkit';

const GROUND = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T.......................LLLLLLLLL....T.....T',
  'T..THHHHH...........T...LLLLLLLLL....HHHHH.T',
  'T...HHHHH...hhhh........LLLLLLLLL....HHHHH.T',
  'T...HHHHH...hhhh........LLLLDLLLL....HHHHH.T',
  'T..........................___.............T',
  'T.....T..T......_____________________......T',
  'T.............._______________________.....T',
  'Thhhh........__________________________....T',
  'Thhhh.......______................._____...T',
  'Thhhh......______...................____...T',
  'T........._____......UUUUUUU.........____..T',
  'T.......______....UUUTTTTTTTUUU......_____.T',
  'T......______..T.UTTTTTTTTTTTTTU......______',
  '____________....UTTTTTTTTTTTTTTTU......_____',
  '__________.....UTTTTTTTTTTTTTTTTTU....._____',
  '_________......UTTTTTTTTTTTTTTTTTU....._____',
  'T....___......UTTTTTTTTTTTTTTTTTTTU........T',
  'T....___.......UTTTTTTTTTTTTTTTTTU.........T',
  'T....___.......UTTTTTTTTTTTTTTTTTUHHHHHH...T',
  'T.T..___........UTTTTTTTTTTTTTTTU.HHHHHH.T.T',
  'T....___.........UTTTTTTTTTTTTTU..HHDHHH...T',
  'Thhh.___..........UUUTTTTTTTUUUP.........P.T',
  'Thhh.__________________________.........P..T',
  'Thhh.__________________________..B...B.....T',
  'T....__________________________............T',
  'T.............HHHHH.hhhh...........B...B..TT',
  'T...T.......T.HHHHH.hhhh......P.P.B...B....T',
  'T.....................T....................T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];

const TOWN = defineArea({
  id: 'rootfall',
  regionId: 'canopy',
  kind: 'town',
  name: 'Rootfall',
  climate: 'forest',
  // Timber homes with bark-brown roofs; homes of old ruin stone built into the root.
  legend: townLegend(
    {
      house: 'house',
      houseColor: 0xa5764a,
      house2: 'church-ruin',
      house2Color: 0x9a947a,
      roofColor: 0x7a5232,
    },
    {
      B: { tile: 'hall-hive', flags: ['SOLID'], color: 0xc89a40 },
      P: { tile: 'flowerbed', flags: ['SOLID'], color: 0xd0a040 },
    },
  ),
  ground: GROUND,
  overhead: withRoofs(GROUND),
  warps: [
    { id: 'hall-door', x: 28, y: 4, to: { areaId: 'rootfall-hall', warpId: 'entrance' }, exit: 'down' },
    { id: HOME_DOOR, x: 36, y: 21, to: { areaId: 'rootfall-honey-house', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'mossgate', offset: -3, range: [14, 17] },
    { edge: 'right', areaId: 'fernroot-trail', offset: -2, range: [13, 17] },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    { kind: 'npc', id: 'rootfall-birder', x: 10, y: 22, facing: 'down' },
    pickup(42, 1, 'field-orb', { qty: 2, hidden: true }),
    { kind: 'item', id: 'rack-grapple', x: 2, y: 12, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'rootfall-ranger', x: 3, y: 12, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 13, text: 'Rootfall. The hall is up on the root shelf.' },
    { kind: 'sign', id: 'hall-sign', x: 26, y: 5, text: 'Rootfall Hall: bug and grass.' },
    { kind: 'sign', id: 'ranger-sign', x: 1, y: 12, text: 'Ranger post: lines and hooks.' },
    {
      kind: 'sign',
      id: 'root-sign',
      x: 20,
      y: 10,
      text: 'The Great Root. Older than the ruins. Please do not carve your name in it.',
    },
    { kind: 'sign', id: 'meadow-sign', x: 31, y: 24, text: 'Honey meadow. Walk slowly past the hives.' },
    // Townsfolk.
    { kind: 'npc', id: 'rootfall-elder', x: 11, y: 6, facing: 'down' },
    { kind: 'npc', id: 'rootfall-hiker', x: 38, y: 6, facing: 'down' },
    { kind: 'npc', id: 'rootfall-student', x: 34, y: 11, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootfall-kid', x: 3, y: 26, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootfall-gardener', x: 28, y: 27, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootfall-beekeeper', x: 36, y: 23, facing: 'left' },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});

/** The mending house by the west gate, the store on the high street under the hall. */
export const AREA = withServices(TOWN, { care: { x: 8, y: 17 }, store: { x: 17, y: 2 } });
