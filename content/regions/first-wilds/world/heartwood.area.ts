/**
 * Heartwood, the eighth route (forest): the deep giant-tree forest, with a root-cellar stair
 * down to the Glowroot Caverns, the Origin Tree to the north and the World Arena to the east.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'heartwood',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Heartwood',
  climate: 'forest',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTT___TTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTToooTTToooTToTToooTTTooToT___TTTTTToTTTFTTTTooTToTTTToToTT',
    'ToooooooooooToooTToooooooooo___oooooTFFFFFFFTooToooToooTooTT',
    'TToooooooooooooooooooooooooo___oooooFFFFFFFFFFFooooooooooTTT',
    'TooooooooooooooooTTToooooooo___oooooFFFFFFFFFFoooooooooooooT',
    'TToooooooooo~~~~~TTToooooooo___oooooFFFFFFFTFFFoooooooooooTT',
    'TTooooooo~~~~~~~~~~~oooooooo___ooooFFFFFFFFTTTFoooooooooooTT',
    'TTooooooo~~~~~~~~~~~oooooooo___oooooFFFFFFTTTTTooooooooooooT',
    'TToooooo~~~~~~~~~~~~oooooooo___oooooooFFFFTTTToooTTTooooooTT',
    'TToooooo~o~~~~~~~~~~oooooooo___ooooooooooFoToooooTTTTooooooT',
    'TTooooooo~~~~~~~~~~~oooooooo___ooooooooooooooooooTTToooooooT',
    'Tooooooooooo~~~o~ooooooooooo___oooooooooooooooooooTooooooooT',
    'TToooooooooooooooooooooooooo___ooooooooooooooooooooooooooooT',
    'TToooooooooooooooooooooooooo___ooooooooooooooooooooooooooooT',
    'TToooooooooooooooooooooooooo___oooooooooooooooooooooooooooTT',
    '____________________________________________________________',
    '____________________________________________________________',
    '____________________________________________________________',
    'Toooooooo___ooooooooooooooooooooooooooooooooooooooooooooooTT',
    'TTToooooo___ooooooooooooooooooooooooooooooooooooooooooooooTT',
    'TTToooooo___ooooooooooooooooooooooooooooooooooooooooooooooTT',
    'Toooooooo___ooooooooooFFFFFFooooooooooooooooooooooooooooooTT',
    'ToToooooo___oooooooFFoFFFFFooooooooooFooFooooooooooFoooTTooT',
    'Toooooooo___oooooooFFFFFFFFFFFooooFFFFFFFFFooooooFFFFFTTTTTT',
    'Toooooooo___oooooooTTFFFFFFFFFFooFFFFFFFFFFoooooFFFFFFTTTooT',
    'TTooooooo___ooooooTTTFFFFFFFFFFooFFFFFFFFFFFFoooFFFFFFFFoooT',
    'Toooooooo___oooooTTTFFFFFFFFFFFooFFFFFFFFFFFooooFFFFFFFoooTT',
    'TTooooooo___ooooTTTTTFFFFFFFFFoooFFFFFFFFFFFooooFFFFFFFooooT',
    'TTooooooo___ooooTTTTTFFFFFFoooooooFFFFFFFFFoFoTTTooooooooooT',
    'ToToooooT___ooooTTTTTFoooooooooooooFFFFFFFFooooToooooooooooT',
    'Toooooooo___oooooTTToooooooooooooooFoFoFFoooooTToooooooooooT',
    'TTooooooo___ooooooooooooooooooooooooooooooooTTTTTooooooooooT',
    'TTooooooooooooooooooooTTTooooooooooooooooooTTTTTTooooooooooT',
    'TooooooooouoooooooooooooooooooooooooooooooooTTTTToooooTTToTT',
    'ToooooooooooooooooooooooooooooooooooooooooooooTTooooooTTTooT',
    'ToooTTooooTooooooooooToooooooooooooTooooooToooooooooooTTTooT',
    'ToooooToToTTToTTTTTToooToooTooTooTooToTTTToooToToTTTTTToTToT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    {
      id: 'glowroot-mouth',
      x: 10,
      y: 33,
      to: { areaId: 'cavern-glowroot', warpId: 'heartwood-stair' },
      exit: 'up',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'rootgather', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'world-arena', offset: 0, range: [15, 18] },
    { edge: 'up', areaId: 'origin-tree', offset: -10, range: [28, 31] },
  ],
  objects: [
    { kind: 'npc', id: 'heartwood-traveller', x: 6, y: 14, facing: 'down' },
    {
      kind: 'sign',
      id: 'wood-sign',
      x: 5,
      y: 14,
      text: 'Heartwood. North, the Origin Tree. East, the World Arena.',
    },
    { kind: 'sign', id: 'cave-sign', x: 12, y: 31, text: 'A root-cellar stair, going down.' },
    // NPC-REGION: new people and pickups.
    pickup(46, 8, 'whole-tonic'),
    pickup(58, 7, 'summit-orb', { qty: 2, hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'heartwood-straggler', x: 14, y: 12, facing: 'up' },
    // Roadside healer (owner decision v0.73): heals, never a wake-up point.
    { kind: 'npc', id: 'heartwood-root-warden', x: 31, y: 4, facing: 'left' },
  ],
  habitats: [
    { habitatId: 'heartwood-pools', rect: [8, 5, 12, 7] },
    { habitatId: 'heartwood-floor', rect: [33, 22, 12, 9] },
    { habitatId: 'heartwood-floor', rect: [35, 1, 12, 9] },
    { habitatId: 'heartwood-floor', rect: [19, 21, 12, 9] },
    { habitatId: 'heartwood-floor', rect: [48, 22, 8, 6] },
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});
