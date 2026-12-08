/**
 * Ricegrass Floodplain (track R1): the plains route upstream of the delta. Rice paddies hold the walking
 * habitat, the flooded plots the water habitat. Reached on foot from Glasswater Flats; the mud dike runs
 * east into Upriver Mill.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'ricegrass-floodplain',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Ricegrass Floodplain',
  climate: 'plains',
  legend: TIDEWATER_LEGEND,
  ground: [
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    'YGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGGGGGGGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGGGGGYGGGGGYGGGGGGGGGGGGGGGGGGGGGGY',
    'YGGGGGRRRRRRRRRRRRRRGG~~~~GGGGGGGYGGGGGGRRRRRRRRRRRRGGGY',
    'YGGGGGRRRRRRRRRRRRRRGG~~~~GGGGGGGGGGGGGYRRRRRRRRRRRRGGGY',
    'YGGGGGRRRRRRRRRRRRRRGG~~~~GGGGGGGGGGGGGGRRRRRRRRRRRRGGGY',
    'YGGGGGRRRRRRRRRRRRRRGGGGGGRRRRRRRRRRRRGGRRRRRRRRRRRRGGGY',
    'YGGGGGRRRRRRRRRRRRRRGGGGGGRRRRRRRRRRRRGGRRRRRRRRRRRRGGGY',
    'YGGGGGRRRRRRRRRRRRRRGGGGGGRRRRRRRRRRRRGGRRRRRRRRRRRRGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGGYGGRRRRRRRRRRRRGGRRRRRRRRRRRRGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGGGGGRRRRRRRRRRRRGGGGGGGGYGGGGGGGGY',
    'YGGG~~~GGGGGGGGYGGGYGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGY',
    'YGGG~~~GGGGYGGGGGGGGGGGGGGRRRRRRRRRRRRRRRRRRRRGGYGGGGGGY',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    'YGGGGGGGGGGGGGGGGYGGGGGGRRRRRRRRRRRRRRRRRRRRRRRGGGGGGGGY',
    'YGGGGGGGGGGGGGGYGGYGGGGYGGGYGGGGGGGGGGGGGGGGGGGGGYGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGGGRRRRRRRRRRRRRRRRGGGGGGGGGGGGGGGY',
    'YGGGGGGGRRRRRRRRRRGGGYGGRRRRRRRRRRRRRRRRGGGG~~~~~~~~GGYY',
    'YGGGGGGGRRRRRRRRRRGGGGGGRRRRRRRRRRRRRRRRGGGG~~~~~~~~GGGY',
    'YGGGGGGGRRRRRRRRRRGGGGGGRRRRRRRRRRRRRRRRGGGG~~~~~~~~GGGY',
    'YGGGGGGGRRRRRRRRRRGGGGGGRRRRRRRRRRRRRRRRGGGG~~~~~~~~GGGY',
    'YGGGGGGGRRRRRRRRRRGGGGGGRRRRRRRRRRRRRRRRGGGG~~~~~~~~GGGY',
    'YGGGGGGGRRRRRRRRRRGYGGGGRRRRRRRRRRRRRRRRGGGG~~~~~~~~GGGY',
    'YGGGGGGGGGGGGGGGGGGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGY',
    'YGGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGY',
    'YGGGGGGGYGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGY',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
  ],
  seams: [
    { edge: 'left', areaId: 'glasswater-flats', offset: 5, range: [14, 17] },
    { edge: 'right', areaId: 'upriver-mill', offset: -2, range: [14, 16] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 3, y: 13, text: 'Ricegrass Floodplain. Keep to the dikes.' },
    // Track ENTRY-tidewater: a traveller with tips.
    { kind: 'npc', id: 'dike-hiker', x: 10, y: 13, facing: 'down' },
    // TOWNLIFE-tidewater: the stretch of dike the spring tide broke.
    { kind: 'npc', id: 'dike-farmer', x: 50, y: 19, facing: 'down' },
    {
      kind: 'sign',
      id: 'dike-breach',
      x: 52,
      y: 20,
      text: 'Sandbags, stacked three high. The sea came through here at the last spring tide.',
    },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    pickup(54, 1, 'mending-salve'),
    pickup(54, 27, 'shore-orb', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'floodplain-ricegrass', rect: [6, 4, 14, 6] },
    { habitatId: 'floodplain-ricegrass', rect: [26, 7, 12, 5] },
    { habitatId: 'floodplain-ricegrass', rect: [24, 19, 16, 7] },
    { habitatId: 'floodplain-ricegrass', rect: [40, 4, 12, 7] },
    { habitatId: 'floodplain-ricegrass', rect: [8, 20, 10, 6] },
    // PERFBAL (speedrun-g: "1 encounter in 200 s"): ricegrass verges on both sides of the road, so
    // a player who keeps to the road still meets Kindrels.
    { habitatId: 'floodplain-ricegrass', rect: [26, 13, 20, 1] },
    { habitatId: 'floodplain-ricegrass', rect: [24, 17, 23, 1] },
    { habitatId: 'floodplain-ponds', rect: [22, 4, 4, 3] },
    { habitatId: 'floodplain-ponds', rect: [44, 20, 8, 6] },
    { habitatId: 'floodplain-ponds', rect: [4, 12, 3, 3] },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});
