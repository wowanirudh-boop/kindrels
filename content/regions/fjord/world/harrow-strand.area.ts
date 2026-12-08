/**
 * Harrow Strand (track R4): the first route, a shingle shore under the fjord cliffs. Three
 * patches of sea-thrift hold the walking habitat; the open fjord and a tide pond hold the water
 * habitat (the coast always has one). The channel in the north edge leads out into Kelp Sound,
 * so it needs the Reed Skiff.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'harrow-strand',
  regionId: 'fjord',
  kind: 'route',
  name: 'Harrow Strand',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    '####################~~~~~~~~~###############################',
    '####################~~~~~~~~~###############################',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##.........#.........................#....................##',
    '##...................#.#.#..........#........#............##',
    '##......,,,,,,,,...........~~~~~~..#....#...,,,,,,,,#.#...##',
    '##.#...,,,,,,,,,,.........~~~~~~~~.........,,,,,,,,,,.....##',
    '##....,,,,,,,,,,,,......#.~~~~~~~~........,,,,,,,,,,,,....##',
    '##....,,,,,,,,,,,,.....#..~~~~~~~~........,,,,,,,,,,,,#..###',
    '##....,,,,,,,,,,,,...#.....~~~~~~....#.....,,,,,,,,,,.....##',
    '##......,,,,,,,,.............#...#..........,,,,,,,.......##',
    '___......................................................___',
    '____________________________________________________________',
    '____________________________________________________________',
    '___......................................................___',
    '##.............#.......................#.................###',
    '##.........................,,,,,,,,,...........#..........##',
    '##.......................,,,,,,,,,,,,,....................##',
    '##..........#.......#...,,,,,,,,,,,,,,......#.............##',
    '##...................#..,,,,,,,,,,,,,,..........#.........##',
    '##.......................,,,,,,,,,,,,.............#.......##',
    '##....#..................#.,,,,,,,,#......................##',
    '##........#....#...#.....#................................##',
    '##..........#..#.......#...#.........#..........#.........##',
    '##.#........#.......#.#.#........#.......#................##',
    '############################################################',
    '############################################################',
  ],
  seams: [
    { edge: 'left', areaId: 'harrowhaven', offset: -2, range: [14, 18] },
    { edge: 'right', areaId: 'heather-moor', offset: -2, range: [14, 18] },
    { edge: 'up', areaId: 'kelp-sound', offset: 0, range: [20, 29] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 3, y: 13, text: 'Harrow Strand. Mind the surf.' },
    // NPC-REGION: living NPCs and pickups.
    // TOWNLIFE: a ferry passenger camping by the road; Skerry's perch (the gull post's catch quest).
    { kind: 'npc', id: 'passenger-ruth', x: 5, y: 13, facing: 'right' },
    {
      kind: 'sign',
      id: 'gull-perch',
      x: 47,
      y: 7,
      text: 'A tall post on the sand, white with gull feathers.',
    },
    pickup(56, 7, 'field-orb', { qty: 2 }),
    pickup(3, 26, 'mending-salve'),
    pickup(21, 27, 'keen-orb', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'strand-shore', rect: [6, 8, 12, 6] },
    { habitatId: 'strand-shore', rect: [24, 19, 14, 6] },
    { habitatId: 'strand-shore', rect: [42, 8, 12, 6] },
    { habitatId: 'strand-tide', rect: [26, 8, 8, 5] },
    { habitatId: 'strand-tide', rect: [1, 1, 58, 5] },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});
