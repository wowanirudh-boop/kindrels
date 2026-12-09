/**
 * Barley Terraces (track R2): the first route (relLevel [40, 120]). Three tiers of tall-grass
 * patches climb the valley wall; the terrace ledges drop one way, and the stair gap at the centre
 * joins the tiers both ways. The road enters from Stepvale in the west and leaves east to the
 * prayer-flag ridge.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'barley-terraces',
  regionId: 'terrace',
  kind: 'route',
  name: 'Barley Terraces',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: [
    '########################################################',
    '#.......................T..__......................T...#',
    '#...,,,,,,,,,,,,,,,,.......__...,,,,,,,,,,,,,,,,,,T....#',
    '#...,,,,,,,,,,,,,,,,.......__...,,,,,,,,,,,,,,,,,,.....#',
    '#...,,,,,,,,,,,,,,,,..#....__...,,,,,,,,,,,,,,,,,,.....#',
    '#...,,,,,,,,,,,,,,,,.......__...,,,,,,,,,,,,,,,,,,.....#',
    '#...,,,,,,,,,,,,,,,,.....T.__...,,,,,,,,,,,,,,,,,,.....#',
    '#..........T..........T....__....................T#....#',
    '#.llllllllllllllllllllllll____llllllllllllllllllllllll.#',
    '#.............TT.........T.__.......#...#..............#',
    '#..........................__..........................#',
    '#..........................__..........................#',
    '__.........................__...................T......#',
    '_____________________________..........................#',
    '_____________________________.........................__',
    '__.....T.........T.........__.........................__',
    '#...,,,,,,,,,,,,,,........._____________________________',
    '#...,,,,,,,,,,,,,,........._____________________________',
    '#...,,,,,,,,,,,,,,.........__..............#........T..#',
    '#...,,,,,,,,,,,,,,.......#.__.....,,,,,,,,,,,,,,,,.....#',
    '#......T..#................__.....,,,,,,,,,,,,,,,,..#..#',
    '##........................#__...T.,,,,,,,,,,,,,,,,.....#',
    '#..........................__..........................#',
    '#.llllllllllllllllllllllll____llllllllllllllllllllllll.#',
    '#..........................__..........................#',
    '#...,,,,,,,,,,,,,,,,.......__.....,,,,,,,,,,,,,,,,.....#',
    '#...,,,,,,,,,,,,,,,,.......__.....,,,,,,,,,,,,,,,,.T...#',
    '#..T,,,,,,,,,,,,,,,,.......T.....T,,,,,,,,,,,,,,,,.....#',
    '#...,,,,,,,,,,,,,,,,......TT...........................#',
    '########################################################',
  ],
  seams: [
    {
      edge: 'left',
      areaId: 'stepvale',
      offset: 0,
      range: [12, 16],
    },
    {
      edge: 'right',
      areaId: 'prayer-flag-ridge',
      offset: 6,
      range: [14, 18],
    },
  ],
  objects: [
    // Track NPC-REGION: pickups.
    pickup(1, 9, 'mending-salve'),
    // A catalyst find (track EVO): rime-crystal for a catalyst evolution of a family living here.
    pickup(2, 9, 'rime-crystal'),
    pickup(40, 22, 'field-orb', { qty: 2 }),
    pickup(54, 1, 'field-orb', { hidden: true }),
    // Services, townsfolk and travellers (track ENTRY-terrace).
    { kind: 'npc', id: 'barley-herder', x: 40, y: 11, facing: 'down' },
    { kind: 'npc', id: 'route-climber', x: 8, y: 10, facing: 'down' },
    // Roadside healer (owner decision v0.73): the gleaners' shelter at the lower field's end.
    { kind: 'npc', id: 'field-healer', x: 50, y: 22, facing: 'down' },
    {
      kind: 'sign',
      id: 'route-sign',
      x: 3,
      y: 12,
      text: 'Barley Terraces. The stair gap joins the tiers.',
    },
  ],
  habitats: [
    {
      habitatId: 'barley-grass',
      rect: [4, 2, 16, 5],
    },
    {
      habitatId: 'barley-grass',
      rect: [32, 2, 18, 5],
    },
    {
      habitatId: 'barley-grass',
      rect: [4, 16, 14, 4],
    },
    {
      habitatId: 'barley-grass',
      rect: [34, 19, 16, 3],
    },
    {
      habitatId: 'barley-lower-meadow',
      rect: [4, 25, 16, 4],
    },
    {
      habitatId: 'barley-lower-meadow',
      rect: [34, 25, 16, 3],
    },
  ],
  spawn: {
    x: 2,
    y: 13,
    facing: 'right',
  },
});
