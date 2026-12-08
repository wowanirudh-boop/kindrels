/**
 * The Origin Tree (landmark, forest): the great tree whose roots shelter the oldest creatures.
 * Story hook: the global factions’ reveal site.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'origin-tree',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'The Origin Tree',
  climate: 'forest',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTooTooTToTTToooToTToTooTooTTToTTToToToT',
    'TTooooooooooToooooooooooooTooToooooooooT',
    'TToooooooooooooooooooooooooooooooooooooT',
    'TooooTooooooooooooooooooooooooooooooooTT',
    'TTooTTToooooooooooooooooooooooooooooooTT',
    'ToooooooooooooooooTTTTToooooooooooooooTT',
    'TTooooooooooooooTTTTTTTTToooooooooooooTT',
    'TooooooooooooooTTTTTTTTTTTooooooooooooTT',
    'TToTTToooooooooTTTTTTTTTTToooooooooooToT',
    'TTooTooooooooooTTTTTTTTTTTooooooooooooTT',
    'TToooooooooooooTTTTTTTTTTTooooooooooooTT',
    'TooooooooooooooTTTTTTTTTTTooooooooooooTT',
    'ToooooooooooooooTTTTTTTTTooooooooooooooT',
    'TTooooooooooooooooTTToTooooooooooooooToT',
    'ToooooooooooooooooooooooooooooooooTToooT',
    'Tooooooo_________________________ooooooT',
    'Tooooooo_________________________ooooToT',
    'TToooooo_________________________ooooooT',
    'TTTooooooooooooooo___oooooFoFooooooooooT',
    'Tooooooooooooooooo___ooooFFFFFoTTTooooTT',
    'TooooooooTTFoooooo___oooFFFFFFFFoooooooT',
    'TTooooFFTTTFFooooo___oooFFFFFFFFoooooooT',
    'TTooooFFFTFFFooooo___oooFFFFFFFooooooooT',
    'ToooooFFFFFFFFoooo___oooFFFFFFFooooooToT',
    'TTooooFFFFFFFooooo___oooooFFooooooooooTT',
    'ToToooFFFFFFFooooo___oooooooooooTTTooooT',
    'TTooooooFTooooTooo___ooTooooooToooTooooT',
    'ToTToooTTTTTooTTTo___ToToToToTTTTToooToT',
    'TTTTTTTTTTTTTTTTTT___TTTTTTTTTTTTTTTTTTT',
  ],
  seams: [{ edge: 'down', areaId: 'heartwood', offset: 10, range: [18, 21] }],
  objects: [
    {
      kind: 'sign',
      id: 'tree-sign',
      x: 17,
      y: 20,
      text: 'The Origin Tree. Every creature’s oldest memory begins in these roots.',
    },
    { kind: 'npc', id: 'origin-keeper', x: 21, y: 15, facing: 'down' },
    // NPC-REGION: new people and pickups.
    pickup(23, 6, 'whole-tonic'),
    pickup(1, 24, 'sight-lens', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'origintree-roots', rect: [6, 21, 8, 7] },
    { habitatId: 'origintree-roots', rect: [24, 19, 8, 7] },
  ],
  spawn: { x: 19, y: 27, facing: 'up' },
});
