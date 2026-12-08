/**
 * Glacier Lake (track R2): the last route (relLevel [460, 540]). A band of open lake water splits
 * the south shore from the north bank: the Reed Skiff is needed to cross to Mirrormere. The south
 * shore has the ice-cave exit.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'glacier-lake',
  regionId: 'terrace',
  kind: 'route',
  name: 'Glacier Lake',
  climate: 'cold',
  legend: TERRACE_LEGEND,
  ground: [
    '######################################iiii##############',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniiiinnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnInnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnInnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnInnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnI#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnn#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn########nnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn########nnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn########nnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn###D####nnn#',
    '#nnnnnnnnnniiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiinnnnnn#',
    '#nnnnnnnnnniiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiinnnnnn#',
    '#nnnnnnnnIniinnnnnnnnnnnnnnnnnnnnnInnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnniiiinnnInnnnnnnnnnnnnnnnnnnnnnnInnnnnnnnnnnnn#',
    '##########iiii##########################################',
  ],
  warps: [
    {
      id: 'cave-exit',
      x: 47,
      y: 31,
      to: {
        areaId: 'ice-caves',
        warpId: 'lake-stair',
      },
      exit: 'down',
    },
  ],
  seams: [
    {
      edge: 'down',
      areaId: 'icefall-pass',
      offset: 8,
      range: [10, 14],
    },
    {
      edge: 'up',
      areaId: 'mirrormere',
      offset: -18,
      range: [38, 42],
    },
  ],
  objects: [
    // Track NPC-REGION: pickups.
    pickup(54, 1, 'frost-orb'),
    pickup(54, 38, 'deep-salve', { hidden: true }),
    // Services, townsfolk and travellers (track ENTRY-terrace).
    { kind: 'npc', id: 'glacier-guide', x: 25, y: 36, facing: 'up' },
    {
      kind: 'sign',
      id: 'route-sign',
      x: 13,
      y: 37,
      text: 'Glacier Lake. A skiff crosses to Mirrormere.',
    },
    {
      kind: 'sign',
      id: 'cave-sign',
      x: 46,
      y: 31,
      text: 'Ice caves.',
    },
  ],
  habitats: [
    {
      habitatId: 'glacier-water',
      rect: [1, 14, 54, 12],
    },
    {
      habitatId: 'lake-shore',
      rect: [26, 27, 16, 4],
    },
    {
      habitatId: 'lake-shore',
      rect: [2, 34, 8, 4],
    },
    {
      habitatId: 'lake-shore',
      rect: [16, 34, 26, 4],
    },
    {
      habitatId: 'lake-shore',
      rect: [3, 2, 30, 10],
    },
    {
      habitatId: 'lake-shore',
      rect: [44, 3, 10, 9],
    },
  ],
  spawn: {
    x: 11,
    y: 37,
    facing: 'up',
  },
});
