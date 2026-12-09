/**
 * Basalt Flats (track R4): the black-sand lava desert, dry in the mountains' rain shadow.
 * Black sand and deep drifts (Dune Treads from Steamholt keep the pace) hold two walking
 * habitats. The road runs east to Northsound.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'basalt-flats',
  regionId: 'fjord',
  kind: 'route',
  name: 'Basalt Flats',
  climate: 'arid',
  legend: FJORD_LEGEND,
  ground: [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRbRbbbbbbRbbbbbbbbbbbRbbRbbbbRbRbRRRbbRbbbbbRbbRbbbRbRbbbRR',
    'RRbbRbbbbBBBBBBBbbbbbRbbRbRbbbbbbbbbbbbRbbbRRbbbRbbbbbbbbbRR',
    'RRbbbbbBBBSSSSSBBbbbbbbRbbbbRbbbbbbbbbbbbbbbRbbBBBBBBRbbbbRR',
    'RRbbbbBBSSSSSSSSBBbbbbbbRRbbbbbbbbbRbbbbbbRbbBBBBBBBBBBbbbRR',
    'RRbbbbBBSSSSSSSSBBbbbbbbbbbbbbbRRbRbbbbbbRbRBBBBBBBBBBBBbbRR',
    'RRbRbbBBSSSSSSSSBBRbbbbbbbbbbbbbRbbbbRbRbbbRBBBBBBBBBBBBbbRR',
    'RRbbbbbBBBSSSSBBBbbRbRbbbbbbbbbbbbbRbbbbbbbbBBBBBBBBBBBBbbRR',
    'RRbbbRbbBBBBBBBbbRbbbbbbbbbbbRRbbbbbbbbbbbbRBBBBBBBBBBBbbbRR',
    'RRbbbbbbbbbbRbbbbbbbbbbbbbbbbRbbbbbRbbbbbbbbbbBBBBBBBBBbRbRR',
    'RRbbbbbbbbbbbbRbbbbbbRbbbbbbbbbbbbRbbbbbbbbbbbbBBBBBBBbbRbRR',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    'RRbbbbRbbbbbbRbbbbbbbbbbbbRbbbbbRbRbbbbbbbRRbbbbbbbbbbbbbbRR',
    'RRbbbbbbbbRbbbbbbbbbbbbbbbbbbbbbRbbbbbbbbbbbbbbbbbbbbbbbRbRR',
    'RRbRbbRbbbRbbbbbbbbbbbbbbbbbbBBBBBBBbbbbbbRRRbbbbbRbbbbbbbRR',
    'RRbbbbbbbbbbbRbbbbbRbbbbbbbbBBBBBBBBBBBbbRRbRRbbbbbbRbbbRbRR',
    'RRbbbbbRbbbbBBBBBBbbbbbbbbBBBBSSSSSSBBBBbbbbbbRbbbbbbbbbRbRR',
    'RRRbRbbRbbbBBBBBBBBBbbbRbbBBSSSSSSSSSSBBRbbbbRbbbbbRbbbRRbRR',
    'RRbRbbbbbbBBBBBBBBBBbbbbbRBBSSSSSSSSSSBBbbbbbRbbbbRbbRbbbbRR',
    'RRRbbbbbbbBBBBBBBBBBbbRbRbBBSSSSSSSSSBBbbbbbbbbbbbbbbbbbbbRR',
    'RRRbbbbbbbBBBBBBBBBBRbbbbRbBBBSSSSSSBBBbbbRbbRbbbbbbRbRbbbRR',
    'RRbbbbbRbbRbBBBBBBbbbbRbbRbbRbBBBBBBBbbbbbbbbbbbbbbbbRbRbbRR',
    'RRRbbbbRbbbRbbbbbRRbRbbbbbbbbbbbbbbbRbbbbbbRbbRRRbbbbbbbbbRR',
    'RRbbbbbbbbbbbbbbbbbbRbbbbbbbbbbbbbbbbbbRbbbbbbbbbbbbbbRbbbRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  seams: [
    { edge: 'left', areaId: 'steamholt', offset: -1, range: [12, 16] },
    { edge: 'right', areaId: 'northsound', offset: 0, range: [12, 16] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 3, y: 11, text: 'Basalt Flats. The mountains keep the rain off.' },
    // NPC-REGION: living NPCs and pickups.
    // TOWNLIFE: the arena stands' timber wagon, stuck in the black sand.
    { kind: 'npc', id: 'carter-frode', x: 30, y: 11, facing: 'down' },
    pickup(2, 2, 'keen-orb', { qty: 2 }),
    // A catalyst find (track EVO): halo-prism for a catalyst evolution of a family living here.
    pickup(2, 3, 'halo-prism'),
    pickup(54, 25, 'whole-tonic', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'basalt-sand', rect: [6, 3, 12, 7] },
    { habitatId: 'basalt-sand', rect: [26, 18, 14, 8] },
    { habitatId: 'basalt-sand', rect: [44, 4, 12, 8] },
    { habitatId: 'basalt-gully', rect: [10, 20, 10, 6] },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});
