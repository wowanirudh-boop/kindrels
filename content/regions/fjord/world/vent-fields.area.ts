/**
 * Vent Fields (track R4): geothermal ground at the foot of the glacier. Steam grates hold the
 * walking habitat and the hot springs the water habitat. The road runs east into Steamholt.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'vent-fields',
  regionId: 'fjord',
  kind: 'route',
  name: 'Vent Fields',
  climate: 'hot',
  legend: FJORD_LEGEND,
  ground: [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRvvvvvvvvRRvvvvvvvvRvRvvvvvvvvvvRvvRvvvvvvvvvvvvvvvvvRR',
    'RRvRvvRvvvvvvvvvvvvvvvvvRvvRvvvRvvvRvRvvvvvvvvvvvvvvvvRR',
    'RRvRvvvvvvvvRvvvvvvvRRvvvvRvvvRvRRvvvvvvVVVVVVVVvvvRvvRR',
    'RRvvvvvvVVVVVVVvvRvvvvvvvRvvvvvvRvvvvvvVVVVVVVVVVRvvvvRR',
    'RRvvvvVVVVVVVVVVVvvvvvvvvvvvvvvvRvvvvvVVVVVVVVVVVVvvvvRR',
    'RRvvRvVVVVVVVVVVVVvvvvvvRRvvvvvvRRvvvvVVVVVVVVVVVVvRvRRR',
    'RRRvvvVVVVVVVVVVVVvvvvvvvvvRvvvRRvvvvvRVVVVVVVVVVvvvvRRR',
    'RRvvvvVVVVVVVVVVVvvvvvvvvvvRRvvvvvvvvvvvVVVVVVVvvvvvvvRR',
    'RRvvvvvvVVVVVVVVvvvvvvvvvvvRvvvvvvvvvvvvvvvvvvvvvRvvvvRR',
    'RRvvvvvvvvvvvvvvvvvRvvvvvvvvvvvvvvvvvRvvvvvRvRvvvRvvvRRR',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'RRvvvvvvvvvvvvvvvvvvRvvvvvRvvvvvvvvvvvvvvvvRvvvvvvvvvvRR',
    'RRvvvvvvRvRvvvvvvRvvvvvvvvvvvvRRvvvvvvvvvvvRvvvvRvvvvvRR',
    'RRvvvvvvvvvvRvvvvvvvvvvvvvvvRvvvvvRvvvRvvvvvvvvvvvvvvvRR',
    'RRvvvRvRvvvvvvvvvvvvvvvvRvRVVVVVVVVvvvvvRvvvsssssvvvvvRR',
    'RRvvvvvRsssssssvvvRvvvvvvVVVVVVVVVVVVvvvvvvsssssssssvvRR',
    'RRvvvvvssssssssssvvvvvvvVVVVVVVVVVVVVVvvvvssssssssssRvRR',
    'RRvvvvssssssssssssvvvvRvVVVVVVVVVVVVVVRvvRssssssssssvvRR',
    'RRRvvvssssssssssssvvvvvvVVVVVVVVVVVVVVvvvvssssssssssvvRR',
    'RRvvvvssssssssssssvvvvvvvVVVVVVVVVVVVvvvvvvRssssssvvvvRR',
    'RRvvvvvssssssssssvvRvvRvvvvVVVVVVVVVvvvvvvvvvvvvRvvvvvRR',
    'RRvRvRvvssssssssRvvvvvvvvvvvvRvvvvvvvvvvvvvvvvvvRvvvvvRR',
    'RRvvRvvvvvvvvvvvvvvRvvvvvvvvvvvvRvvvvvvvvvvRvvvvvvvvvRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  seams: [
    { edge: 'left', areaId: 'glacier-field', offset: 0, range: [12, 16] },
    { edge: 'right', areaId: 'steamholt', offset: -1, range: [12, 16] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 3, y: 11, text: 'Vent Fields. Stay off the grates.' },
    // NPC-REGION: living NPCs and pickups.
    // TOWNLIFE: a mine hand and his sleeping cart Kindrel; the miners' pool (Steamholt's battle quest).
    { kind: 'npc', id: 'mine-hand-torgeir', x: 9, y: 18, facing: 'down' },
    {
      kind: 'sign',
      id: 'miners-pool',
      x: 8,
      y: 19,
      text: 'The miners’ pool. Warm water, a bench, a towel hook.',
    },
    pickup(4, 26, 'remedy-tonic'),
    pickup(37, 2, 'deep-salve', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'vent-grate', rect: [6, 5, 12, 6] },
    { habitatId: 'vent-grate', rect: [24, 19, 14, 7] },
    { habitatId: 'vent-slope', rect: [38, 4, 12, 6] },
    { habitatId: 'vent-springs', rect: [6, 20, 12, 7] },
    { habitatId: 'vent-springs', rect: [42, 19, 10, 6] },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});
