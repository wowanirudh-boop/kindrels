/**
 * Redrock Mesa, the fifth route (arid, red-rock desert): deep dunes (slow without the Dune
 * Treads) and a climb cliff to the Fossil Cliffs.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'redrock-mesa',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Redrock Mesa',
  climate: 'arid',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'RRRRRRRRRRRRRRRRRRRRRR___RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRssRssRRRsRRRsRssRRRs___sRsRsRsRssRRRRRRsRssRRRRRRRRRsR',
    'RRssssRsssRssssssssRss___sssssssssRsRssssssRssRsssssssRR',
    'Rsssssssssssssssssssss___sssssssssssssssssssssssssssssRR',
    'Rsssssssssssssssssssss___ssssssssssssssssssssssssssssRRR',
    'Rsssssssssssssssssssss___ssssssssssssssssssssssssssssRsR',
    'Rsssssssssssssssssssss___sssssssssssssssssRssssssssssssR',
    'RsssssssssSSssSsssssss___ssssssssssssssssRRRsssssssssssR',
    'RssssssSSSSSSSSSSsssss___sssssssssssssssssRssssssssssssR',
    'RsssssSSSSSSSSSSSSSsss___ssssssssssssssysssssssssssssRRR',
    'RsssssSSSSSSSSSSSSSSss___sssssssssssyyyyyyyssssssssssRRR',
    'RRsssSSSSSSSSSSSSSSSss___ssssssssssyyyyyyyyyyssssssssssR',
    'RRsSSSSSSSSSSSSSSSSSss___sssssssssyyyyyyyyyyyysssssssssR',
    'RRRssSSSSSSSSSSSSSSsss___sssssssssyyyyyyyyyyyysssssssssR',
    'RssssSSSSSSSSSSSSSSSss___ssssssssysyyyyyyyyysssssssssRRR',
    'RRsssSSSSSSSSSSSSSSSss___sssssssssyyyyyyyyyyysssssssssRR',
    'RssssssSSSSSSSSSSSssss___ssssssssssyyyyyyyyyssssssssssRR',
    'RRssssssssssSSssSsssss___ssssssssssssssssssssssssssssssR',
    'RRssssssssssssssssssss___sssssssssssssssssssssssssssssRR',
    'RRssssssssssssssssssss___________________ssssssssssssssR',
    'RRssssssssssssssssssss____________________sssssssssssssR',
    'RRsssssssssssssssssssss___________________sssssssssssssR',
    'RRsssssssssssssssssssssssssssssssssssss___sssssssssssssR',
    'Rsyssysysssssssssssssssssssssssssssssss___sssssssssssssR',
    'Ryyyyyyysysssssssssssssssssssssssssssss___ssssssssssssRR',
    'Ryyyyyyyyysssssssssssssssssssssssssssss___sssssssssssssR',
    'Ryyyyyyyyyyssssssssssssssssssssssssssss___ssssssssssssRR',
    'RRyyyyyyyyyssssssssssssssssssss___________sssssssssssssR',
    'RRyyyyyyyyysssssssssssssssssss____________ssssssssssssRR',
    'RRyyyyyyyyysssssssssssssssssss___________sssssssssssssRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRCCCRRRRRRRRRRRRRRRRRRRRRRR',
    'RRssssssssssssssssssssssssssss___ssssssssssyssssssssssRR',
    'Rsssssssssssssssssssssssssssss___ssssssssyyyyyyyssssssRR',
    'Rsssssssssssssssssssssssssssss___sssssssyyyyyyyyyssssssR',
    'RRssssssssssssssssssssssssssss___ssssssyyyyyyyyyysssssRR',
    'RRssssssssssssssssssssssssssss___sssssssyyyyyyyyyysssssR',
    'RRRssssRsssssRsssRsRssssRssRss___ssssssssyyyyyyyRssssssR',
    'RRRRsRRRssRRsRRRRsRRsRsRRsssRR___sRRRRsssRsRRRyRRRRsRRsR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR___RRRRRRRRRRRRRRRRRRRRRRR',
  ],
  seams: [
    { edge: 'up', areaId: 'stonecircle', offset: 0, range: [22, 25] },
    { edge: 'down', areaId: 'fossil-cliffs', offset: 0, range: [30, 33] },
  ],
  objects: [
    { kind: 'npc', id: 'redrock-prospector', x: 26, y: 22, facing: 'down' },
    {
      kind: 'sign',
      id: 'mesa-sign',
      x: 21,
      y: 4,
      text: 'Redrock Mesa. Deep sand slows the feet; wide soles help.',
    },
    { kind: 'sign', id: 'cliff-sign', x: 34, y: 33, text: 'A cliff of fossil bone and red stone. Climb it.' },
    // NPC-REGION: new people and pickups.
    pickup(41, 8, 'dune-orb', { qty: 2 }),
    pickup(54, 5, 'remedy-tonic', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'redrock-drover', x: 14, y: 17, facing: 'up' },
    {
      kind: 'sign',
      id: 'cart-sign',
      x: 12,
      y: 18,
      text: 'A fleet survey cart, sunk to its axle in the dunes.',
    },
  ],
  habitats: [
    { habitatId: 'redrock-dunes', rect: [3, 7, 17, 11] },
    { habitatId: 'redrock-scrub', rect: [33, 9, 13, 8] },
    { habitatId: 'redrock-scrub', rect: [1, 23, 10, 7] },
    { habitatId: 'redrock-scrub', rect: [39, 32, 11, 7] },
  ],
  spawn: { x: 23, y: 2, facing: 'down' },
});
