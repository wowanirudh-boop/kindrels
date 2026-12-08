/**
 * The sea caves (track R4; world-regions draft §3.7): under Beaconholm's cliffs. A lit
 * antechamber (the Tide Lung, a sign) opens onto DARK galleries (the Glow Lantern): a gallery
 * room, a quiet grotto (the clue site), a dark pool and a dig chamber with five dig spots. The
 * stair from Beaconholm comes in at the south-west; a second way in is the cave mouth on Kelp
 * Sound, a landing at the east end of the pool chamber.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'sea-caves',
  regionId: 'fjord',
  kind: 'underground',
  name: 'Sea caves',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxddddddddddddddddxddddddddddxxxx',
    'xxxxdddddddxxddddddddddddddddxddddddddddxxxx',
    'xxxxdddddddxxdd::::::::::::ddxdd%dddd%ddxxxx',
    'xxxxddddddddddd::::::::::::ddxddddddddddxxxx',
    'xxxxddddddddddd::::::::::::ddxddddddddddxxxx',
    'xxxxdddddddxxdd::::::::::::ddxd%dddddd%dxxxx',
    'xxxxdddddddxxdd::::::::::::ddxddddd%ddddxxxx',
    'xxxxxxxxxxxxxdd::::::::::::ddxddddddddddxxxx',
    'xxxxxxxxxxxxxddddddddddddddddxxxxxdddxxxxxxx',
    'xxxxxxxxxxxxxddddddddddddddddxxxxxdddxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxxdddxxxxxxx',
    'xxffffffffffxxxxxxdddxxxxxxxxxddddddddddxxxx',
    'xxffffffffffxxxxxxdddxxxxxxxxxddddddddddxxxx',
    'xxffffffffffxxxxxxdddxxxxxxxxxddqqqqqqddxxxx',
    'xxffffffffffddddddddddddddddddddqqqqqqffxxxx',
    'xxffffffffffddddddddddddddddddddqqqqqqffuxxx',
    'xxffffffffffddddddddddddddddddddqqqqqqffxxxx',
    'xxffffffffffxxxxxxxxxxxxxxxxxxddddddddddxxxx',
    'xxffffffffffxxxxxxxxxxxxxxxxxxddddddddddxxxx',
    'xxxxxxuxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'beaconholm-stair', x: 6, y: 22, to: { areaId: 'beaconholm', warpId: 'cave-stair' }, exit: 'up' },
    { id: 'mouth', x: 40, y: 18, to: { areaId: 'kelp-sound', warpId: 'cave-mouth' }, exit: 'left' },
  ],
  objects: [
    { kind: 'item', id: 'lung-pickup', x: 4, y: 16, itemId: 'tide-lung' },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 8,
      y: 15,
      text: 'Beyond this chamber the galleries are dark.',
    },
    { kind: 'sign', id: 'clue-site', x: 7, y: 6, text: 'A quiet grotto. The walls are worn smooth.' },
    { kind: 'dig', id: 'dig-1', x: 32, y: 5 },
    { kind: 'dig', id: 'dig-2', x: 37, y: 5 },
    { kind: 'dig', id: 'dig-3', x: 38, y: 8 },
    { kind: 'dig', id: 'dig-4', x: 31, y: 8 },
    { kind: 'dig', id: 'dig-5', x: 35, y: 9 },
    // NPC-REGION: living NPCs and pickups.
    pickup(4, 4, 'rekindle-spark'),
    pickup(4, 9, 'sight-lens', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'sea-cave-galleries', rect: [15, 5, 12, 6] },
    { habitatId: 'sea-cave-pools', rect: [32, 16, 6, 4] },
    { habitatId: 'sea-cave-dig', rect: [30, 3, 10, 8] },
  ],
  spawn: { x: 6, y: 21, facing: 'up' },
});
