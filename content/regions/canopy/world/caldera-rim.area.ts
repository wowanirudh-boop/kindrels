/**
 * Caldera Rim (track R5): the volcanic caldera's ash rim, with lava pools between. Ash-field patches
 * (walk habitat), the terrain control hall in the north and the tube mouth in the east, which is the
 * only way to Sunspire. Levels [520, 600].
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'caldera-rim',
  regionId: 'canopy',
  kind: 'route',
  name: 'Caldera Rim',
  climate: 'hot',
  legend: CANOPY_LEGEND,
  ground: [
    '####################################################',
    '#VVVVVVVVVVVlVVlVVVVVVVVVVVVVVVVVVVVVlVlVVVVVVVVVVV#',
    '#VVVVVVVVVVlVVVVVVVVLLLLLLLLLLLVVVVVVlVlVVVVVVVVVVV#',
    '#VVVlVVVVVVVVVVVVVVVLLLLLLLLLLLVVVVVvvvvvvvvvvvvVVV#',
    '#VVVVVVVVVlVVVVVVVVVLLLLLLLLLLLVVVVVvvvvvvvvvvvvVVV#',
    '#VVVVVVVVVVVVVVVVlVVLLLLLDLLLLLVVVVVvvvvvvvvvvvvVVV#',
    '#VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVvvvvvvvvvvvvVVV#',
    '#lVVVVVVVVVVlVVVVVVlVVVVVVVVVVVlVVVVvvvvvvvvvvvvVVV#',
    '#VVVVVVVVVVVVVVVVVVVlVVVVVVVVVVVVVVVvvvvvvvvvvvvVVV#',
    '#VVVVVVVVVVVVVVVVVVVlVVVVVVVVVVVVVVlVVVVVVVVVVVVVVV#',
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV',
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV',
    'VVVVVVVVvvvvvvvvvvvvVVVVVVvvvvvvvvvvVVVVVVVVVVVVVVVV',
    'VVVVVVVVvvvvvvvvvvvvVVVVVVvvvvvvvvvvVVVVVVVVVVVVVVVV',
    '#VVVlVVVvvvvvvvvvvvvVVVVVVvvvvvvvvvvVVVVVVVVVVVVVVV#',
    '#VVVVVVVvvvvvvvvvvvvVVVVVVvvvvvvvvvvVVVVVVVVVVVVVVV#',
    '#VVVVVVVvvvvvvvvvvvvlVVVVVvvvvvvvvvvVVVVVVVVVVVVVVV#',
    '#VVVVVVVvvvvvvvvvvvvVVVVVVvvvvvvvvvvVVVVVVVVVlVVVVV#',
    '#VVVVVVVvvvvvvvvvvvvVVVVlVvvvvvvvvvvVVVVVVVVVVllVVV#',
    '#VVlVVVVVVVVlVllVVVVVVVVVVvvvvvvvvvvVVVVVVVVVVVVlVV#',
    '#VVVVVVVVVVVVlVVVVVlVVVVVVVVVVVVVVVVVVVVVVVVVVVVVlV#',
    '#VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVlVlVV#',
    '#VVVVVVVVVVVlVVVVVVVVVVVVVVVlVVVVllVVVVVVVVVVVVVVVV#',
    '#VVVVVlVVVVVVVVVVVVVVVlVVVVVVVVVVVVVVVVVVVVDVVVVVlV#',
    '#VVVVVVVVVVVVVVVVVVVVlVVVVVVVVlVVVVVVVVVVVVVVVVVVVV#',
    '#VVVVVVVVVVlVVVVVVVVVlVVVllVVVVVVVVVVVVVVVVVVVVVVVV#',
    '#VVVVVVVVVVVVVVVVVVVlVVVVVVVVVVVVVlVVVVVVVVVVVVVVVV#',
    '#lVVVVVVVVVVVVVVVVVVVVVllVVVVVVVVVVVVVVVVVVVVVVVVVV#',
    '#llVVVVVVVVVlVVVVlVVVVVVVVVVVVVVVVVVVVVVVVlVVVVVVVV#',
    '####################################################',
  ],
  warps: [
    { id: 'hall-door', x: 25, y: 5, to: { areaId: 'caldera-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'tube-mouth', x: 43, y: 23, to: { areaId: 'lava-tubes', warpId: 'rim-mouth' }, exit: 'up' },
  ],
  seams: [{ edge: 'left', areaId: 'frostcap-ascent', offset: -2, range: [10, 14] }],
  objects: [
    // TOWNLIFE-canopy: the vent-keeper's apprentice, by the ash nests.
    { kind: 'npc', id: 'caldera-apprentice', x: 44, y: 10, facing: 'up' },
    // NPC-REGION: living NPCs, pickups.
    pickup(50, 1, 'ember-orb', { qty: 2 }),
    pickup(3, 27, 'rekindle-spark', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 9, text: 'Caldera Rim. Stay off the glowing rock.' },
    { kind: 'sign', id: 'hall-sign', x: 23, y: 6, text: 'Caldera Hall: terrain control.' },
    { kind: 'sign', id: 'tube-sign', x: 40, y: 23, text: 'Lava tubes: lamps required.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'caldera-walker', x: 30, y: 10, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'caldera-ash', rect: [8, 12, 12, 7] },
    { habitatId: 'caldera-ash', rect: [26, 12, 10, 8] },
    { habitatId: 'caldera-ash', rect: [36, 3, 12, 6] },
  ],
  spawn: { x: 2, y: 11, facing: 'right' },
});
