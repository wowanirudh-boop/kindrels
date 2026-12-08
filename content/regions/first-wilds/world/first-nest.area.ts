/**
 * The First Nest (landmark, hot): a caldera ring of twig-wall and shell floor, north of
 * Cinderfall Road over the climb wall. Story hook: a faction site.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'first-nest',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'The First Nest',
  climate: 'hot',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'llllllllllllllllllllllllllllllllllllllll',
    'lbllbllbllbllllbllbllllbllllbblbbbbbblll',
    'lbbbbblbblbbbbbbbbbbblbbbbbblbbbbbbbbbll',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbblbl',
    'llbMMMMMMbbbbbbbbbbbbbbbbbbblllbbbbbbbll',
    'lbbMMMMMMMbbbbbbbEEEEEEbbbbblllbMMMMMbll',
    'llMMMMMMMMbbbbEEEEEEEEEEEEEblllMMMMMMMbl',
    'lbbMMMMMMMMbbbEEEeeeeeeeeEEEbbbMMMMMMMbl',
    'lbbMMMMMMbbbEEEeeeeeeeeeeeEEEbbMMMMMMMll',
    'lbbbbbbbbbbbEEeeeeeeeeeeeeeEEbbbMMMMblbl',
    'llbbbbbbbbbbEEeeeeeeeeeeeeeEEEbbbbbbbbll',
    'lbbbbbbbbbbEEeeeeeeeeeeeeeeeEEbbbbbbbbll',
    'lblbbbbbbbbEEeeeeeeeeeeeeeeEEbbbbbbbblbl',
    'llbbbbbbbbbbEEeeeeeeeeeeeeeEEbbbbbbbblll',
    'llbbbbbbbbbbEEEeeeeeeeeeeeEEbbbbbbbbbbll',
    'llbbbbbbbbbbbEEEEeeeeeeeeEEbbbbbbaabbbbl',
    'llbbbbbbbbbbbbbEEEeeeEEEEEbbbbbaaaaablbl',
    'lbbbbbbbbbbbbbbbbEeeeEEEbbbbbbaaaaaaaabl',
    'llbbbbbbbbbbbbbbbbeeebbbbbbbbaaaaaaaaall',
    'llbblllbbbbbbbbbbb___bbbbbbbbbaaaaaaabbl',
    'lbbblllbbbbbbbbbbb___bbbbbbbbbaaaaaabbbl',
    'llbblllbbbbbbbbbbb___bbbbbbbbbbbbaabbbbl',
    'lbbbbbbbbbbbbbbbbb___bbbbbbbbbbbbbbbbbll',
    'llbbbbbbbbbbaaaaab___bbbbbbbbbbbbbbbbbll',
    'lbbbbbbbbbbaaaaaaa___bbbbbbbbbbbbbbbblbl',
    'llbbbbbbbbbaaaaaaa___bbbbbbbbbbbbbbbbbll',
    'lbbbbbbbbbaaaaaaaa___bbbbbbbbbbbbbbbbbll',
    'lbbbbbbbbbbbaaaaaa___bbbblbblblbblbblbll',
    'lblblbbbblllalblll___llbbbbbbbblbblbbbbl',
    'llllllllllllllllll___lllllllllllllllllll',
  ],
  seams: [{ edge: 'down', areaId: 'cinderfall-road', offset: 10, range: [18, 21] }],
  objects: [
    {
      kind: 'sign',
      id: 'nest-sign',
      x: 17,
      y: 20,
      text: 'The First Nest. The shells here are older than any record.',
    },
    { kind: 'npc', id: 'nest-watcher', x: 21, y: 13, facing: 'down' },
    // NPC-REGION: new people and pickups.
    pickup(16, 5, 'deep-salve'),
    pickup(31, 5, 'rekindle-spark', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'firstnest-embers', rect: [10, 23, 8, 6] },
    { habitatId: 'firstnest-embers', rect: [29, 15, 9, 7] },
  ],
  spawn: { x: 19, y: 27, facing: 'up' },
});
