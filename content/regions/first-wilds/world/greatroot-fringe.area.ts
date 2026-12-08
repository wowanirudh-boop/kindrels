/**
 * Greatroot Fringe, the seventh route (forest, giant-tree forest): a wall of roots in the
 * middle is climbed with the Grapple Line.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'greatroot-fringe',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Greatroot Fringe',
  climate: 'forest',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TooTToTTTTTTTFToTTToTTTooooooTTTooToToToTTTooToTToooTToToooT',
    'TTTTToFFFFTFFFFFFooooooooTToTTToooooTooooTooooooTooTooTooTTT',
    'TTTTToFFFFFFFFFFFFooooTTTToooTToooTooooToooooooTTTooooooooTT',
    'TTTTTFFFFFFFFFFFFooooTTTTToooTTooTTTooTTTFooooTTTTooooooooTT',
    'ToooooFFFFFFFFFFFFooooTTTooooTToooToTTTFFFFooooTTTToooooooTT',
    'ToooooFFFFFFFFFFoFoooooToooooTToooFTTTTTFFFFFFooooToooooooTT',
    'TToooooFFFFFFFoFoooooooooooooTToooFFTTTFFFFFFooooTTTToooooTT',
    'ToooooooooFFoooooooooooooooooTTooFFFFFFFFFFFFFooTTTTToooooTT',
    'TooooooooooooooooooooooooooooTTooFFFFFFFFFFFFoooTTTTooooooTT',
    'TooooooooooooooooooooooooooooTToooFFFFFFFFFFoooooooTooooooTT',
    'TToooooooooooooooooooooooooooTToooooFFFFFFoFoooooooooooooTTT',
    'TToooooooooooooooooooooooooooTTooooooFoFFoooooooooooooooooTT',
    'TooooooooooooooooooooooooooooTToooooooooooooooooooooooooooTT',
    'TToooooooooooooooooooooooooooTToooooooooooooooooooooooooooTT',
    '_____________________________CC_____________________________',
    '_____________________________CC_____________________________',
    '_____________________________CC_____________________________',
    'TooooooooooooooooooooooooooooTToooooooooooooooooooooooooooTT',
    'TToooooooooooooooooooooooooooTTooooooooooooooooooooooooooooT',
    'TToooooooooooooooooooooooooooTTooooooooooooooooooooooooooooT',
    'TToToooooooooooooTTToooooooooTTooooooooooooooooToooooooooooT',
    'ToTTTooooooooooooTTToooooooooTToooooooooooooooTTTooooooooooT',
    'TTTTTToooFoFFooooTTToooooooooTTooooooooooFFFFTTTTFFoooooooTT',
    'TTTTTTFFFFFFFFFFoooooooooooooTToooooooooFFFFFTTTTFFoFoooToTT',
    'TTTTTTFFFFFFFFFFFooooooooooooTToooooooFFFFFFFTTTTFFFFooTTTTT',
    'TTooFFFFFFFFFFFTTTFooooooooooTTooooooooFFFFFFTTTFFFFoooTTTTT',
    'TToooFFFFFFFFFFTTTTooooooooooTToooooooFFFFFFFFFFFFFFFooTTTTT',
    'TooooFFFFFFFFFFFTToooooooooooTTooooooooFFFFFFFFFFFFooooooooT',
    'TToooFFFFFFFFFFFFooooooooooooTToooooooooFooFFFFFFFooooooooTT',
    'TooooooFFFFFFFFFoToooooooooooTToooooooooooooFoFFoooooooooooT',
    'TToooooooooooFooTTTooooooooooTTooooooooooooooTTTooooooooooTT',
    'TooooooooooooooooToooooooooooTToooooooooooooTTTTTooooooooToT',
    'TooooooooooooooToooooooooooooTTooooooTooooTooTTToTooooooooTT',
    'ToooTTTTTTTTToToTToooTToToTTTTTTToooTTTTToTTooTTTTTTTTooooTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  seams: [
    { edge: 'left', areaId: 'reedmouth', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'rootgather', offset: 0, range: [15, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'greatroot-hiker', x: 26, y: 14, facing: 'right' },
    {
      kind: 'sign',
      id: 'fringe-sign',
      x: 5,
      y: 14,
      text: 'Greatroot Fringe. The roots ahead are walls to anyone without a line.',
    },
    // NPC-REGION: new people and pickups.
    pickup(33, 3, 'canopy-orb', { qty: 2 }),
    pickup(58, 1, 'remedy-tonic', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'greatroot-order-scout', x: 27, y: 12, facing: 'right' },
  ],
  habitats: [
    { habitatId: 'greatroot-ferns', rect: [4, 23, 15, 9] },
    { habitatId: 'greatroot-ferns', rect: [5, 1, 13, 8] },
    { habitatId: 'greatroot-ferns', rect: [38, 23, 15, 8] },
    { habitatId: 'greatroot-ferns', rect: [33, 4, 13, 9] },
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});
