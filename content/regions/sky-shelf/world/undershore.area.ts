/**
 * Undershore: the shore town beneath the shelf. The falls come in from the north edge. The dockmaster hands
 * over the Reed Skiff. Twinstep Hall (combo) stands north of the quay; the door in the north-east leads up to the
 * root of the hollow core. A shingle beach holds the walking habitat and the sea the water habitat; the wind lift
 * to the Shattered Isle stands on an islet across the water (the skiff).
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'undershore',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Undershore',
  climate: 'coast',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^.....................^^^^^^^^^^^^^',
    '^^^^^^^^^^.....................^^^^^^^^^^^^^',
    '^^^^^^^^^^.....................^^^^^^^^^^^^^',
    '^^^^^^^^^^.......................^^^^^^^^^^^',
    '^^^^^^^^^........LLLLLLLLLL.........^^^^^^^^',
    '^^^^^^...........LLLLLLLLLL.....LLLLLL^^^^^^',
    '^^^^^^...........LLLLLLLLLL.....LLLLLL..^^^^',
    '^^^^.............LLLLLDLLLL.....LLLLLL...^^^',
    '^^^^............................LLLDLL...^^^',
    '^^^.......................................^^',
    '^^^.......................................^^',
    '^^......HHHHH..............................^',
    '^^......HHHHH..............................^',
    '^^^.k.k.HHDHH.............................^^',
    '^^^........................................^',
    '^^^...........HHHHH.................k.k...^^',
    '^^^^..........HHHHH......................^^^',
    '^^^^^.........HHDHH......................^^^',
    '^^^^^..................................^^^^^',
    '^^^^^^^...............................^^^^^^',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~YYYYY~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~YYYYY~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~YYYYY~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { id: 'hall-door', x: 22, y: 7, to: { areaId: 'twinstep-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'underside-door',
      x: 35,
      y: 8,
      to: { areaId: 'hollow-core-root', warpId: 'underside' },
      exit: 'down',
    },
    {
      id: 'lift-shatter',
      x: 36,
      y: 27,
      to: { areaId: 'shattered-isle', warpId: 'lift-undershore' },
      exit: 'up',
    },
  ],
  seams: [{ edge: 'up', areaId: 'gravity-falls', offset: 0, range: [10, 31] }],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 12, y: 6, text: 'Undershore.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 8, text: 'Twinstep Hall: combo.' },
    { kind: 'npc', id: 'dockmaster', x: 26, y: 12, facing: 'down' },
    { kind: 'item', id: 'skiff-rack', x: 28, y: 12, itemId: 'reed-skiff', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 14, y: 9, facing: 'down' },
    { kind: 'sign', id: 'healer-sign', x: 7, y: 14, text: 'Healer. Free rest for every Kindrel.' },
    { kind: 'sign', id: 'shop-sign', x: 35, y: 16, text: 'Shop: orbs, salves and charms.' },
    { kind: 'npc', id: 'undershore-healer', x: 5, y: 13, facing: 'down' },
    { kind: 'npc', id: 'undershore-shop-clerk', x: 37, y: 15, facing: 'down' },
    { kind: 'npc', id: 'beachcomber', x: 10, y: 19, facing: 'down' },
    { kind: 'npc', id: 'net-mender', x: 32, y: 19, facing: 'down' },
    { kind: 'npc', id: 'diver', x: 6, y: 18, facing: 'right' },
    { kind: 'npc', id: 'harbour-kid', x: 26, y: 16, facing: 'up' },
    { kind: 'npc', id: 'engine-stoker', x: 40, y: 10, facing: 'left' },
    { kind: 'sign', id: 'lift-sign', x: 33, y: 22, text: 'Wind lift: across the water.' },
  ],
  habitats: [
    { habitatId: 'undershore-shingle', rect: [4, 20, 36, 5] },
    { habitatId: 'undershore-sea', rect: [0, 25, 44, 5] },
  ],
  spawn: { x: 20, y: 9, facing: 'down' },
});
