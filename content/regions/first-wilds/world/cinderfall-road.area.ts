/**
 * Cinderfall Road, the first route (hot, volcanic badlands). The Grapple Line lies in a cairn
 * beside the road; the wall in the north is climbed with it, up to the First Nest.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'cinderfall-road',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Cinderfall Road',
  climate: 'hot',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'llllllllllllllllllllllllllll___lllllllllllllllllllllllllllll',
    'llllbbbblbbbbbblllblllbbbbll___lbbbbbbllblbblbbllblbblbbllll',
    'llbbbbbbblbbbbbbbbbbbbllbbbb___bblbblbbbbbllbbblblbblbbbblll',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbb___bbbbbbbbbbbbbbbbbbbbbbbbbbbbl',
    'lbbbbbbbbbbbbbbbbbbbbbbbbbbb___bbbbbbbbbbbbbbbbbbbbbbbbbbbll',
    '############################CCC#############################',
    '############################CCC#############################',
    'lbbbbbbbbbbbbbbbbbaaaaaaaaab___bbbbbbbbbblllaaaabbbMbbbbbbll',
    'lbbbbbbbbbbbbbbbbaaaaaaaaaaa___bbbbbbbbblllllaaaabMMMMMbbbbl',
    'llbbbbbbbbbbbbbbbaaaaalllabb___bbbbbbbbaalllaaaaabMMMMMMbbll',
    'lbbbbbbbbbbbbbbbbbaaaallllbb___bbbbbbbbbaaaaaaaaalMMMMMbbbll',
    'lbbbbbbbbbbbbbbbbbbbbblllbbb___bbbbbbbbbbaaaaaabbbbbMbbbbbll',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbb___bbbbbbbbbbbaaaabbbbbbbbbbbbll',
    'lbbbbbbbbbbbbbbbbbbbbbbbbbbb___bbbbbbbbbbbbbbbbbbbbbbbbbbbbl',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbb___bbbbbbbbbbbbbbbbbbbbbbbbbbbll',
    '____________________________________________________________',
    '____________________________________________________________',
    '____________________________________________________________',
    'lbbbbbbbbbaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbll',
    'lllbbbaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbl',
    'llbbbbaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbll',
    'lbbbbbaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbblllbbbbbbbbbbbbll',
    'lbbbbaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbblllbbbbbbbbbbbbbl',
    'lbbbbbaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbblllbbbbbbbbbbbbll',
    'llbbbbbaaaaaaaaaaabbbbbbbbbbbbbbbbbbblllbbbbbbbbbbbbbbbbbbll',
    'lbbbbbbbaaaaaaabbbbbbbbbbbbbbbbbbbbblllllbbbbbbbbbbbbbbbbbbl',
    'lbbbbbbbbbbabbbbbbbbbbbbbbbbbbbbbbbbblllbabaaaabbbbbbbbbbbll',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaMabbbbbbbbbl',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaMMMMMMMMMbbbbl',
    'llbbbbMMMMMbbbbbbbbbbbbbbbbbbbbbbbbbbabaaaaaaaMMMMMMMMMMbbbl',
    'lbbbbMMMMMMMbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaMMMMMMMMMMbbll',
    'lllbMMMMMMMMbblllbbbbbbbbbbbbbbbbbbbbaalllaaaMMMMMMMMMMbbbll',
    'lbbbMMMMMMMMblllllbbbbbbbbbbbbbbbbbbbbbaaaaaaaMaMMMMMMbbblll',
    'lblbbbMMMMbbbblllbbbbbbbbbbbbbbbbblblbbbbblaaaaaaMMMMbbbbbll',
    'llbblllblbblllbllbllblllblllbbblbbllbblbllllllbblblbbblllbll',
    'llllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
  ],
  seams: [
    { edge: 'left', areaId: 'emberroot', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'dawnstep-plain', offset: 0, range: [15, 18] },
    { edge: 'up', areaId: 'first-nest', offset: -10, range: [28, 31] },
  ],
  objects: [
    { kind: 'npc', id: 'cinderfall-hiker', x: 8, y: 14, facing: 'down' },
    { kind: 'npc', id: 'cinderfall-ash-picker', x: 34, y: 13, facing: 'left' },
    {
      kind: 'sign',
      id: 'road-sign',
      x: 5,
      y: 14,
      text: 'Cinderfall Road. East to the steppe; north, a wall of old rope-holds.',
    },
    { kind: 'item', id: 'grapple-cache', x: 14, y: 14, itemId: 'grapple-line' },
    {
      kind: 'sign',
      id: 'cairn-sign',
      x: 15,
      y: 14,
      text: 'A traveller’s cairn. The line coiled here is meant for whoever needs it next.',
    },
    {
      kind: 'sign',
      id: 'wall-sign',
      x: 32,
      y: 9,
      text: 'Hand-holds worn into the rock. A hooked line would find them.',
    },
    // NPC-REGION: new people and pickups.
    pickup(25, 11, 'ember-orb', { qty: 2 }),
    pickup(40, 7, 'remedy-tonic', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'cinderfall-cart-counter', x: 36, y: 8, facing: 'up' },
    {
      kind: 'sign',
      id: 'rut-sign',
      x: 31,
      y: 14,
      text: 'Fresh cart ruts in the ash, all turning north to the climb.',
    },
    // Roadside healer (owner decision v0.73): heals, never a wake-up point.
    { kind: 'npc', id: 'cinderfall-cairn-medic', x: 32, y: 10, facing: 'left' },
  ],
  habitats: [
    { habitatId: 'cinderfall-ashscrub', rect: [5, 18, 13, 9] },
    { habitatId: 'cinderfall-ashscrub', rect: [37, 26, 13, 8] },
    { habitatId: 'cinderfall-ashscrub', rect: [39, 7, 10, 6] },
    { habitatId: 'cinderfall-ashscrub', rect: [17, 7, 11, 4] },
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});
