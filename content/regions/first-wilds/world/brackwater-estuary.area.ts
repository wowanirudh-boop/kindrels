/**
 * Brackwater Estuary, the sixth route (coast, tidal estuary): a deep channel splits it; only
 * the Reed Skiff crosses to Reedmouth.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'brackwater-estuary',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Brackwater Estuary',
  climate: 'coast',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '############################################################',
    '#hhhh#h#hh#hh#hh##h#hh##h###~~~~~hhh##h##hh##h#h#####hhhhh##',
    '##hhhhhh#hh#h#hhhhh#h#hhhhhh~~~~~hhhh#hhhhhhjhhjhhhhhhhhhhh#',
    '##hhhhhhhhhjjhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhjjjjjjjhhhhhhhh##',
    '#hhhhhhhhjjjjjjjjjhhhhhhhhhh~~~~~hhhhhhhhjjjjjjjjjjjhhhhhh##',
    '##hhhhhhhjjjjjjjjjjhhhhhhhhh~~~~~hhhhhhhhjjjjjjjjjjjjhhhhh##',
    '#hhhhhhhjjjjjjjjjjjjhhhhhhhh~~~~~hhhhhhhjjjjjjjjjjjjjhhhhhh#',
    '#h#hhTTjjjjjjjjjjjjhhhhhhhhh~~~~~hhhhhhhhjjjjjjjjjjjhhhhhh##',
    '###hhTTTjjjjjjjjjjjhhhhhhhhh~~~~~hhhhhhhhjjjjjjjjjjhhhhhhhh#',
    '#hhhhTTThjjjjjjjjjhhhhhhhhhh~~~~~hhhhhhhhhhjjjjjjjhhhhhhhh##',
    '##hhhhhhhjhjjjjjjjjhhhhhhhhh~~~~~hhhhhhhhhhhhhjhjhhhhhhhhh##',
    '##hhhhhhhhhjhjhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhh###',
    '#hhhhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhhh#',
    '##hhhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhh##',
    '#hhhhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhh##',
    '____________________________~~~~~h__________________________',
    '____________________________~~~~~h__________________________',
    '____________________________~~~~~h__________________________',
    '##hhhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhjhhjjhhhhhhhh#',
    '##hhhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhjjjjjjjjjhhhhh##',
    '#h#hhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhjjjjjjjjjjjjhhhh##',
    '###hhhhhhhhhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhjjjjjjjjjjjjjhhh##',
    '###hhh##hhhhhhhhhhhh###hhhhh~~~~~hhhhhhhhhjjjjjjjjjjjjjjh###',
    '##hhhh###h###hhhhhhhhhhhhhhh~~~~~hhhhhhhhjjjjjjjjjjjjjjhhh##',
    '#hhhhhh#hh###hhhhhhhhhhhhhhh~~~~~hhhhhhhhhjjjjjjjjjjjjhhhh##',
    '##hTTThhhhh##hhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhjjjjjjjjhhhhh##',
    '##hhhhhhjjjhhhhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhjhhjhhhhhhhh##',
    '#hhhjjjjjjjjjjhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhh##',
    '##jjjjjjjjjjjjjhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhhh#',
    '#hjjjjjjjjjjjjhhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhhh#',
    '##jjjjjjjjjjjjjhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhh###',
    '#hjjjjjjjjjjjjjjhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhh##',
    '#hjjjjjjjjjjjjjhhhhhhhhhhhhh~~~~~hhhhhhhhhhhhhhhhhhhhhhhhh##',
    '#hh#jjjjjjjjjhhh#hhh#hhhh#hh~~~~~#hhhhh#hhh#hhhhhhhhhhhhhh##',
    '#hhhhhj#hj#h##hh#hh#hh##hh##~~~~~h#h##h#h#######h##hhhh#hhh#',
    '############################################################',
  ],
  seams: [
    { edge: 'left', areaId: 'stonecircle', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'reedmouth', offset: 0, range: [15, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'brackwater-wader', x: 24, y: 14, facing: 'right' },
    {
      kind: 'sign',
      id: 'estuary-sign',
      x: 5,
      y: 14,
      text: 'Brackwater Estuary. The channel is deep; only a skiff crosses.',
    },
    { kind: 'sign', id: 'far-sign', x: 54, y: 14, text: 'Reedmouth, east.' },
    // NPC-REGION: new people and pickups.
    pickup(8, 24, 'shore-orb', { qty: 2 }),
    // A catalyst find (track EVO): echo-shell for a catalyst evolution of a family living here.
    pickup(9, 24, 'echo-shell'),
    pickup(58, 2, 'rekindle-spark', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'brackwater-ferry-keeper', x: 27, y: 14, facing: 'right' },
    { kind: 'sign', id: 'ferry-sign', x: 26, y: 18, text: 'Reedmouth ferry. Mooring rope: cut.' },
  ],
  habitats: [
    { habitatId: 'brackwater-channel', rect: [28, 1, 5, 34] },
    { habitatId: 'brackwater-reeds', rect: [2, 26, 14, 9] },
    { habitatId: 'brackwater-reeds', rect: [7, 3, 13, 9] },
    { habitatId: 'brackwater-reeds', rect: [41, 18, 15, 9] },
    { habitatId: 'brackwater-reeds', rect: [40, 2, 13, 9] },
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});
