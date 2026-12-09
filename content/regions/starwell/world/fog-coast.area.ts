/**
 * Fog Coast (track R3): the shore where the desert meets the sea, the region's coast climate. Two
 * dune-grass patches and the shallows (the coast's water habitat, reached with the Reed Skiff).
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'fog-coast',
  regionId: 'starwell',
  kind: 'route',
  name: 'Fog Coast',
  climate: 'coast',
  legend: STARWELL_LEGEND,
  ground: [
    '####################################################',
    '####################################################',
    '####################################################',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '#bbbbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbbbb#',
    '===bbbBBBBBBBBBBBBBBBBbbbbbbbbBBBBBBBBBBBBBBbbbbb===',
    '===bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb===',
    '===bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb===',
    '===bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb===',
    '===bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb===',
    '===bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb===',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '####################################################',
  ],
  overhead: [
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
    '                                                    ',
  ],
  seams: [
    { edge: 'left', areaId: 'gallery-forest', offset: 0, range: [12, 18] },
    { edge: 'right', areaId: 'fogwharf', offset: 0, range: [12, 18] },
  ],
  objects: [
    { kind: 'sign', id: 'coast-sign', x: 3, y: 11, text: 'Fog Coast. Where the desert meets the sea.' },
    { kind: 'sign', id: 'shallows-sign', x: 25, y: 18, text: 'The shallows: a skiff paddles them safely.' },
    // Travellers with tips (track ENTRY-starwell).
    { kind: 'npc', id: 'coast-walker', x: 24, y: 15, facing: 'down' },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    pickup(50, 3, 'shore-orb', { qty: 2 }),
    // A catalyst find (track EVO): kindling-core for a catalyst evolution of a family living here.
    pickup(49, 3, 'kindling-core'),
    pickup(1, 19, 'deep-salve', { hidden: true }),
    // TOWNLIFE-starwell: the fisher's daughter on the far beach (`./quests.ts`).
    { kind: 'npc', id: 'driftwood-girl', x: 47, y: 19, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'fog-coast-dunegrass', rect: [6, 4, 16, 9] },
    { habitatId: 'fog-coast-reeds', rect: [30, 5, 14, 8] },
    { habitatId: 'fog-coast-shallows', rect: [1, 20, 50, 7] },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
