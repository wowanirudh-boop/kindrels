/**
 * Reef Shallows (track R5): the reef east of Reefmouth. A beach strip with shore-scrub patches (walk
 * habitat) and the open shallows (water habitat, needs the Reed Skiff). The islet in the shallows has the
 * river-cave mouth. Levels [270, 350].
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'reef-shallows',
  regionId: 'canopy',
  kind: 'route',
  name: 'Reef Shallows',
  climate: 'coast',
  legend: CANOPY_LEGEND,
  ground: [
    '######################################################',
    '#TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#',
    '#TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#',
    '#TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#',
    '#TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#',
    '#TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#',
    'qqqqqqqqqqqqqqqqqqqqqqqqTqqqqqqqqqqTTqqqqqqqqqqqqqqqqq',
    'qqqqqqqqqqqqqqqqqTqqqqqqqqqqqqqqqqqqqqqqQQQQQQQQQQqqqq',
    'qqqqqqQQQQQQQQQQqqqTqqqqqqqqqqqqqTqqqqqqQQQQQQQQQQqqqq',
    'qqqqqTQQQQQQQQQQqqqqqqqqQQQQQQQQQQQQqqqqQQQQQQQQQQqqqq',
    'qqqqqqQQQQQQQQQQqqqqqqqqQQQQQQQQQQQQTqqqQQQQQQQQQQTqqq',
    'qqqqqqQQQQQQQQQQqTqqqqqqQQQQQQQQQQQQqqqTQQQQQQQQQQTqqq',
    'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
    'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
    'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
    'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTqqqqqqqqqqqqqT#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqqqqq~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqqqqq~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqDqqq~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqqqqq~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~qqqqqqq~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '######################################################',
    '######################################################',
  ],
  warps: [
    { id: 'cave-mouth', x: 33, y: 21, to: { areaId: 'river-caves', warpId: 'cave-mouth' }, exit: 'up' },
  ],
  seams: [{ edge: 'left', areaId: 'reefmouth', offset: -2, range: [12, 16] }],
  objects: [
    // TOWNLIFE-canopy: the pilot whose skiff turned over.
    { kind: 'npc', id: 'reef-pilot', x: 8, y: 16, facing: 'down' },
    {
      kind: 'sign',
      id: 'skiff-sign',
      x: 9,
      y: 16,
      text: 'An overturned skiff. Its hull is scored with long scratches.',
    },
    // NPC-REGION: living NPCs, pickups.
    pickup(51, 15, 'shore-orb'),
    pickup(30, 23, 'sight-lens', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 11, text: 'Reef Shallows. Mind the tide.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'reef-beachcomber', x: 20, y: 13, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'reef-strand', rect: [6, 8, 10, 4] },
    { habitatId: 'reef-strand', rect: [24, 9, 12, 4] },
    { habitatId: 'reef-strand', rect: [40, 7, 10, 5] },
    { habitatId: 'reef-water', rect: [1, 17, 52, 10] },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});
