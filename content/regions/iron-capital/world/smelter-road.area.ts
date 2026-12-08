/**
 * Smelter Road (track R7): the first route, from the Foundry Ward north across the geothermal field. Ash flats hold the walking habitat; steam vents and slag outcrops edge the road. Levels at the band's first placement.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'smelter-road',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Smelter Road',
  climate: 'hot',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '####################_______#################',
    '#...................___....................#',
    '#...................___....................#',
    '#...................___....................#',
    '#.....hhhhhhhhhh....___.####...............#',
    '#.....hhhhhhhhhh....___.####...............#',
    '#.....hhhhhhhhhh....___.####...............#',
    '#.....hhhhhhhhhh....___....................#',
    '#.....hhhhhhhhhh....___....................#',
    '#.....hhhhhhhhhh....___....................#',
    '#...................___.....hhhhhhhhhhhh...#',
    '#...................___.....hhhhhhhhhhhh...#',
    '#..###...........i..___.....hhhhhhhhhhhh...#',
    '#..###..............___.....hhhhhhhhhhhh...#',
    '#..###..............___.....hhhhhhhhhhhh...#',
    '#..###..............___.....hhhhhhhhhhhh...#',
    '#...............ii..___.....hhhhhhhhhhhh...#',
    '#...............ii..___.....hhhhhhhhhhhh...#',
    '#...................___....................#',
    '#...................___....................#',
    '#..hhhhhhhhhhhh.....___....................#',
    '#..hhhhhhhhhhhh.....___....................#',
    '#..hhhhhhhhhhhh.....___..i.................#',
    '#..hhhhhhhhhhhh.....___....................#',
    '#..hhhhhhhhhhhh.....___...............ii...#',
    '#..hhhhhhhhhhhh.....___...............ii...#',
    '#..hhhhhhhhhhhh.....___...........#####....#',
    '#..hhhhhhhhhhhh.....___...........#####....#',
    '#...................___...i.......#####....#',
    '#...................___...........#####....#',
    '#.............i.....___....................#',
    '#...................___....................#',
    '#...................___....................#',
    '##################_______###################',
  ],
  seams: [
    { edge: 'down', areaId: 'foundry-ward', offset: 0, range: [18, 25] },
    { edge: 'up', areaId: 'slagfield', offset: 0, range: [20, 27] },
  ],
  objects: [
    // TOWNLIFE: Matyas (Cinder Gate's letter quest) and the draw notice on the road.
    { kind: 'npc', id: 'smelter-ventman', x: 17, y: 13, facing: 'up' },
    {
      kind: 'sign',
      id: 'draw-notice',
      x: 23,
      y: 18,
      text: 'Draw notice. Every household Kindrel is entered. The draw is read at the depots at month’s turn.',
    },
    // NPC-REGION: living NPCs and pickups.
    pickup(40, 2, 'ember-orb', { qty: 2 }),
    pickup(1, 1, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 19, y: 31, text: 'Smelter Road. Steam vents: keep to the track.' },
    { kind: 'item', id: 'salve-pickup', x: 22, y: 6, itemId: 'mending-salve' },
    { kind: 'npc', id: 'smelter-hiker', x: 22, y: 30, facing: 'up' },
  ],
  habitats: [
    { habitatId: 'smelter-ash', rect: [6, 4, 10, 6] },
    { habitatId: 'smelter-ash', rect: [28, 10, 12, 8] },
    { habitatId: 'smelter-ash', rect: [3, 20, 12, 8] },
  ],
  spawn: { x: 21, y: 30, facing: 'up' },
});
