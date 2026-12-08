/**
 * The Broken Aqueduct (track R2; landmark): the second route (relLevel [80, 160]), the old stair
 * road down the escarpment beside a ruined aqueduct. The sea-side shingle holds the coast's walking
 * habitat. It runs from Stepvale in the north to Saltstair in the south.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'broken-aqueduct',
  regionId: 'terrace',
  kind: 'route',
  name: 'Broken Aqueduct',
  climate: 'coast',
  legend: TERRACE_LEGEND,
  ground: [
    '##################____##################',
    '#.................____.................#',
    '#.................____.................#',
    '#..cccccccccccc...____...cccccccccccc.##',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#.................____.................#',
    '#.lllllllllllllll______lllllllllllllll.#',
    '#.................____.................#',
    '#......#..........____.................#',
    '#.................____.................#',
    '#.AAAAAAAAAAA.....____....AAAAAAAAAAAA##',
    '#.................____.....#......#....#',
    '##...#............____.#...............#',
    '#.................____.................#',
    '#.lllllllllllllll______lllllllllllllll.#',
    '#.................____.................#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#.................____.................#',
    '#.lllllllllllllll______lllllllllllllll.#',
    '#.................____.................#',
    '#.................____.................#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc#..____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____#..cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#..cccccccccccc...____...cccccccccccc..#',
    '#.................____...............#.#',
    '#............#....____.................#',
    '##################____##################',
  ],
  seams: [
    {
      edge: 'up',
      areaId: 'stepvale',
      offset: 0,
      range: [18, 22],
    },
    {
      edge: 'down',
      areaId: 'saltstair',
      offset: 0,
      range: [18, 22],
    },
  ],
  objects: [
    // Track NPC-REGION: pickups (the bead is one of the region's two rare finds).
    pickup(1, 28, 'field-orb', { qty: 2 }),
    // A catalyst find (track EVO): gloam-feather for a catalyst evolution of a family living here.
    pickup(2, 28, 'gloam-feather'),
    pickup(38, 37, 'breath-bead', { hidden: true }),
    // Services, townsfolk and travellers (track ENTRY-terrace).
    { kind: 'npc', id: 'stonemason', x: 22, y: 12, facing: 'left' },
    {
      kind: 'sign',
      id: 'route-sign',
      x: 17,
      y: 3,
      text: 'The broken aqueduct. Saltstair is below.',
    },
  ],
  habitats: [
    {
      habitatId: 'aqueduct-shingle',
      rect: [3, 3, 12, 6],
    },
    {
      habitatId: 'aqueduct-shingle',
      rect: [25, 3, 12, 6],
    },
    {
      habitatId: 'aqueduct-shingle',
      rect: [3, 20, 12, 5],
    },
    {
      habitatId: 'aqueduct-shingle',
      rect: [25, 20, 12, 5],
    },
    {
      habitatId: 'aqueduct-shingle',
      rect: [3, 29, 12, 8],
    },
    {
      habitatId: 'aqueduct-shingle',
      rect: [25, 29, 12, 8],
    },
  ],
  spawn: {
    x: 19,
    y: 2,
    facing: 'down',
  },
});
