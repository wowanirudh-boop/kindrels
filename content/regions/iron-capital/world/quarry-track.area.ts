/**
 * Quarry Track (track R7): the desert road from Grainhold to Quarrytown. The dune belt at the west end is deep sand (slow going without the Dune Treads from Grainhold, but never a wall); scrub patches hold the walking habitat. An adit stair at the north-east leads down into the deep mines.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'quarry-track',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Quarry Track',
  climate: 'arid',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '########################################################',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy######yyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyy######yyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyy######yyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyy##u###yyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaaaaaayyyyyyyyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyy###yaaaaaaaaaaaaaayy####yyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyy###yaaaaaaaaaaaaaayy####yyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyy###yaaaaaaaaaaaaaayy####yyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyy####yyyyyyyyyyyyyyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy#',
    'SSSSSSSS________________________________________________',
    'SSSSSSSS________________________________________________',
    'SSSSSSSS________________________________________________',
    'SSSSSSSS________________________________________________',
    'SSSSSSSS________________________________________________',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy###yyyyyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy###yyyyyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyaaaaaaaaaaaaaaaayyyyyyyyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaayyyyyyaaaaaaaaaaaaaaaayyyyyyyyy#',
    '#SSSSSSSyyyyyyaaaaaaaaaayyyyyyaaaaaaaaaaaaaaaayyyy####y#',
    '#SSSSSSSyyyyyyaaaaaaaaaayyyyyyaaaaaaaaaaaaaaaayyyy####y#',
    '#SSSSSSSyyyyyyaaaaaaaaaayy###yaaaaaaaaaaaaaaaayyyy####y#',
    '#SSSSSSSyyyyyyaaaaaaaaaayy###yaaaaaaaaaaaaaaaayyyy####y#',
    '#SSSSSSSyyyyyyaaaaaaaaaayy###yaaaaaaaaaaaaaaaayyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyaaaaaaaaaaaaaaaayyyyyyyyy#',
    '#SSSSSSSyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy#',
    '########################################################',
  ],
  warps: [
    { id: 'adit-stair', x: 48, y: 5, exit: 'down', to: { areaId: 'deep-mines', warpId: 'adit-stair' } },
  ],
  seams: [
    { edge: 'left', areaId: 'grainhold', offset: 0, range: [13, 18] },
    { edge: 'right', areaId: 'quarrytown', offset: 0, range: [13, 18] },
  ],
  objects: [
    // TOWNLIFE: a stone convoy for the Citadel walls, stuck in the deep sand.
    { kind: 'npc', id: 'quarry-carter', x: 11, y: 12, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    pickup(54, 1, 'dune-orb', { qty: 2 }),
    pickup(54, 23, 'remedy-tonic', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 9, y: 12, text: 'Quarry Track. Deep sand behind you.' },
    { kind: 'npc', id: 'quarry-hiker', x: 6, y: 12, facing: 'right' },
  ],
  habitats: [
    { habitatId: 'quarry-scrub', rect: [14, 3, 14, 8] },
    { habitatId: 'quarry-scrub', rect: [30, 20, 16, 8] },
    { habitatId: 'quarry-scrub', rect: [14, 21, 10, 6] },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});
