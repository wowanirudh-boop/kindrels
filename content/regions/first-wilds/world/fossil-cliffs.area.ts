/**
 * Fossil Cliffs (landmark, arid): bone beds, surface dig spots, and the cave mouth down into
 * Echo Hollows. Story hook: the clue site.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'fossil-cliffs',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Fossil Cliffs',
  climate: 'arid',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR___RRRRRRRRRRRRRRR',
    'RsRssRRRRsRssRRRRsRsRRsRRRRRsR___RsssssRsRRRsssR',
    'RRsRssssssRsssssRsssssRsssssss___ssssssRssssssRR',
    'RRssssssssssssssssssssssssssss___sssssssssssssRR',
    'Rsssssssssssssssssssssssssssss___sssssssssssssRR',
    'RRssssssRRRRRsssssssssssssssss___ssssssssssssssR',
    'RsssssssuRRRRsssssssssssssssss___ssssssssssssssR',
    'Rsssssss_RRRRsssssssssssssssss___ssssssssssssRRR',
    'RRssssss______ssssssssssssssss___sssssssssssssRR',
    'Rsssssss______ssssssssssssssss___ssssssssssssssR',
    'RRsssssssss___ssssssssssssssss___ssssssssssssRsR',
    'RRsssssssss______________________sssssssssssssRR',
    'Rssssssssss______________________sssssssssssssRR',
    'Rsssssssssss_____________________ssssssssssssssR',
    'RsssssssZZZZZZZsssssssssssssss___sssssssssssssRR',
    'RRssyyyyZZZZZZZsssssssssssssss___ssssssssssssssR',
    'RRsyyyyyyyyyysssssssssssssssss___sssssssssssssRR',
    'Rsssyyyyyyyyysssssssssssssssss___sssssssssssssRR',
    'RRsyyyyyyyyyysssssssssssssssss___sss$sssssssssRR',
    'RRsssyyyyyyyysssssssssssssssss___ssssssssssssssR',
    'RsssssssssZZZZZZZZssssssssssss___sssssssssssssRR',
    'RsssssssssZZZZZZZZssssssssssss___ssssssssssssssR',
    'RRssssssssssssssssssssssssssss___sZZZZZZZssssssR',
    'Rsssssssssssssssssssssssssssss___sZZZZZZZssssssR',
    'RRsssssssssssssRRRss$sssssssss___sssssssssssssRR',
    'RRsssssssssssssRRRssssssssssss___sssssssssssssRR',
    'RRssssZZZZZZsssRRRssss$sssssss___ssssssssssssssR',
    'RRssssZZZZZZssssssssssssssssss___sssssyyyyyysysR',
    'RsRsssssssssssssss$RRsssssssss___ssssyyyyyyyyyRR',
    'RssRRRssssssssssssRRRssssssssssssssssyyyyyyyyyyR',
    'RssRRRssssssssssssRRRssssssssssssssssyyyyyyyyysR',
    'RRsRRRsRsssssssssssssssssssssRsssssssyRyyyyyyssR',
    'RsRRsRRsRRssssRRsRsRssRRRRssRRRRRRRRRRRyRRssRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  warps: [
    {
      id: 'hollow-mouth',
      x: 8,
      y: 6,
      to: { areaId: 'cavern-hollows', warpId: 'fossil-stair' },
      exit: 'down',
    },
  ],
  seams: [{ edge: 'up', areaId: 'redrock-mesa', offset: 0, range: [30, 33] }],
  objects: [
    {
      kind: 'sign',
      id: 'cliffs-sign',
      x: 29,
      y: 4,
      text: 'Fossil Cliffs. Someone has chalked an arrow toward the cave in the north-west.',
    },
    { kind: 'npc', id: 'fossil-warden', x: 14, y: 11, facing: 'down' },
    { kind: 'dig', id: 'dig-1', x: 36, y: 18 },
    { kind: 'dig', id: 'dig-2', x: 20, y: 24 },
    { kind: 'dig', id: 'dig-3', x: 22, y: 26 },
    { kind: 'dig', id: 'dig-4', x: 18, y: 28 },
    // NPC-REGION: new people and pickups.
    { kind: 'npc', id: 'fossil-apprentice', x: 28, y: 12, facing: 'left' },
    pickup(3, 28, 'deep-salve'),
    pickup(46, 13, 'summit-orb', { qty: 2, hidden: true }),
    // Roadside healer (owner decision v0.73): heals, never a wake-up point.
    { kind: 'npc', id: 'fossil-cliffs-camp-medic', x: 10, y: 11, facing: 'right' },
  ],
  habitats: [
    { habitatId: 'fossil-dig', rect: [16, 22, 8, 8] },
    { habitatId: 'fossil-grit', rect: [37, 27, 10, 6] },
    { habitatId: 'fossil-grit', rect: [3, 15, 10, 5] },
  ],
  spawn: { x: 31, y: 2, facing: 'down' },
});
