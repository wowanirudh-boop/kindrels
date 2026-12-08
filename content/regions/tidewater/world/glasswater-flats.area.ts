/**
 * Glasswater Flats (track T21): the first route, tidal flats on the coast. Saltgrass patches
 * hold the walking habitat; the lagoon and the tidal channel along the north edge hold the
 * water habitat (the coast always has one, world-regions draft §3.3). The channel mouth in
 * the north edge leads into Rootwater Mangrove, so the mangrove needs the Reed Skiff.
 * R1 additions: the east edge continues on foot into Ricegrass Floodplain; the southern lagoon
 * and a water channel in the south edge lead (by water) into Eveningtide Flats.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';
import { FLOAT_QUEST_PICKUP } from './quests';

export const AREA = defineArea({
  id: 'glasswater-flats',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Glasswater Flats',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    '####################~~~~~~~~################################',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#................._........................................#',
    '#................._........................................#',
    '#....#..,,,,,,,,.._.................#.........,,,,,,,,,....#',
    '#.......,,,,,,,,.._.~~~~~~~~..................,,,,,,,,,....#',
    '#.......,,,,,,,,.._.~~~~~~~~............#.....,,,,,,,,,....#',
    '#.......,,,,,,,,.._.~~~~~~~~..................,,,,,,,,,....#',
    '#.......,,,,,,,,.._.~~~~~~~~...............................#',
    '#................._.~~~~~~~~...............................#',
    '#................._...........,,,,,,,,,,,..............#...#',
    '#................._...........,,,,,,,,,,,...#..............#',
    '#...........#....._...........,,,,,,,,,,,.......###........#',
    '#................._...........,,,,,,,,,,,.......###........#',
    '#................._......#....,,,,,,,,,,,..................#',
    '#................._...........,,,,,,,,,,,...................',
    '=======..........._.................................#.......',
    '=======____________.........................................',
    '=======....................................................#',
    '#..........................................................#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '##############################~~~~~~~#######################',
  ],
  seams: [
    { edge: 'right', areaId: 'ricegrass-floodplain', offset: -5, range: [19, 22] },
    { edge: 'down', areaId: 'eveningtide-flats', offset: -6, range: [30, 37] },
    { edge: 'left', areaId: 'stiltmoor', offset: -6, range: [20, 23] },
    { edge: 'up', areaId: 'rootwater-mangrove', offset: -10, range: [20, 28] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 3, y: 19, text: 'Glasswater Flats. Mind the tide.' },
    // Track ENTRY-tidewater: a traveller with tips.
    { kind: 'npc', id: 'tide-hiker', x: 10, y: 22, facing: 'up' },
    { kind: 'npc', id: 'flats-traveller', x: 44, y: 20, facing: 'left' },
    // Track NPC-CORE's demos: a camp medic who rests the team, a pickup in plain sight, one
    // hidden at the foot of a rock, and the Cradlewater fisher's float (there once asked).
    { kind: 'npc', id: 'flats-medic', x: 6, y: 18, facing: 'down' },
    pickup(40, 7, 'mending-salve'),
    pickup(12, 17, 'field-orb', { qty: 2, hidden: true }),
    FLOAT_QUEST_PICKUP,
  ],
  habitats: [
    { habitatId: 'glasswater-saltgrass', rect: [8, 8, 8, 5] },
    { habitatId: 'glasswater-saltgrass', rect: [30, 14, 11, 6] },
    { habitatId: 'glasswater-saltgrass', rect: [46, 8, 9, 4] },
    { habitatId: 'glasswater-lagoon', rect: [20, 9, 8, 5] },
    { habitatId: 'glasswater-lagoon', rect: [1, 0, 58, 6] },
    { habitatId: 'glasswater-lagoon', rect: [1, 24, 58, 3] },
  ],
  spawn: { x: 2, y: 21, facing: 'right' },
});
