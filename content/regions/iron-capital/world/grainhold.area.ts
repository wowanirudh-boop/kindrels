/**
 * Grainhold (world-regions draft §9; reworked by track TOWNLIFE-iron-capital): open farmsteads
 * along one winding lane. The lane wanders from the west field gate up past the mill pond, down
 * through the orchard to the harvest-fair ground, and back up to the east gate onto the quarry
 * road. The farmsteads stand back from it in fenced or hedged yards: Farmer Jana's in the
 * south-west with its empty plough, the dairy in the north-east. The mill turns on its pond in
 * the north-west. The co-op shed by the east gate holds the Dune Treads (for the deep sand on
 * the quarry road: slow without them). The fighting hall is the big red barn past the fair
 * ground, its door on the south side.
 */
import type { Legend } from '../../../../src/contracts/area';
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

/** The region legend, plus meadow, the lane, farm buildings, fences and roofs. */
const GRAINHOLD_LEGEND: Legend = {
  ...IRON_CAPITAL_LEGEND,
  ',': { tile: 'meadow', color: 0x9ab868 },
  c: { tile: 'path', color: 0xb89a68 },
  H: { tile: 'house', flags: ['SOLID'], color: 0xd8c8a0 },
  Q: { tile: 'house-wall', flags: ['SOLID'], color: 0x9a3a2a },
  F: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
  E: { tile: 'hedge', flags: ['SOLID'], color: 0x4a7a3a },
  Y: { tile: 'mill-wheel', flags: ['SOLID'], color: 0x7a5a3a },
  J: { tile: 'machinery', flags: ['SOLID'], color: 0x6a5a4a },
  t: { tile: 'orchard-tree', flags: ['SOLID'], color: 0x5a8a3a },
  // Roofs: the mill's shingle, thatch, and the barn's red.
  M: { tile: 'roof', color: 0x6a5a48 },
  N: { tile: 'roof', color: 0xc8a050 },
  K: { tile: 'roof', color: 0x8a2a22 },
};

const TOWN = defineArea({
  id: 'grainhold',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Grainhold',
  climate: 'plains',
  legend: GRAINHOLD_LEGEND,
  ground: [
    '############################################',
    '#,,,,,,,,,,,,,,FFFFFFFFFF,EEEEEEEEE,E,,,,,,#',
    '#,,wwwwww,HHHHHFjjjjjjjjF,,,,,,,,,,,E,HHHH,#',
    '#,wwwwwwwYHHHHHFjjjjjjjjF,,t,,t,,t,,E,HHHH,#',
    '#,wwwwwwwYHHHHHFjjjjjjjjF,,,,,,,,,,,E,HHHH,#',
    '#,wwwwwww,HHDHHFjjjjjjjjF,,,t,,,,,,,E,,,,,,#',
    '#,wwwwww,,,,c,,FjjjjjjjjF,,,,,,,,,t,EEE,,EE#',
    '#,,wwwww,,,,c,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,c,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,ccccccc,,,,,,,,,,,,,,,,,,BBBBB,#',
    '#,,,,,,,cccccccccccccc,,,,,,,,,,,,,,,BBBBB,#',
    '#,,,,,,,ccccc,,,,,cccc,,,,,,,,,,,,,,,BBBBB,#',
    '#,,,,cccccccc,,,,,ccccccc,,,,,,,,,,,,,,,,,,#',
    'ccccccccc,,,,,,,,,,,,cccc,,,,,,,,,,,,,,ccccc',
    'ccccccccc,,,,,,,,t,,,ccccccc,,,,,,,ccccccccc',
    'ccccc,,,,,,,,,,,,,,t,,,,cccc,,,,cccccccccccc',
    'ccccc,,,,,,,,,,,,,,,,,,,cccccccccccc,,,ccccc',
    'ccccc,,,,,,,,,,,,t,,,,t,,,,cccccc,,,,,,ccccc',
    '#,,,,,,,,,,,,,,t,,,,t,,,,,cccccc,,,,,,,,,,,#',
    '#,FFFFFFF,,FF,,,,,,,,,,,,,cccccc,,,,,QQQQ,,#',
    '#,,HHHHH,,,,F,,,,,,,,,============,QQQQQQQQ#',
    '#,,HHHHH,JJ,F,jjjjjj,,============,QQQQQQQQ#',
    '#,,HHHHH,,,,F,jjjjjj,,==kk==kk=k==,QQQQQQQQ#',
    '#,,HHDHH,,,,F,jjjjjj,,============,QQQQQQQQ#',
    '#,,,,,,,,,,,,,jjjjjj,,============,QQQQQQQQ#',
    '#,,,,,,,,,,,F,jjjjjj,,==kk===kk===,QQQQQQQQ#',
    '#,jjjjjj,,,,F,jjjjjj,,============,QQQDQQQQ#',
    '#,jjjjjj,,,,F,jjjjjj,,============,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '          MMMMM                       NNNN  ',
    '          MMMMM                       NNNN  ',
    '          MMMMM                             ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                     rrrrr  ',
    '                                     rrrrr  ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                     KKKK   ',
    '   NNNNN                           KKKKKKKK ',
    '   NNNNN                           KKKKKKKK ',
    '   NNNNN                           KKKKKKKK ',
    '                                   KKKKKKKK ',
    '                                   KKKKKKKK ',
    '                                   KKKKKKKK ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 38, y: 26, exit: 'down', to: { areaId: 'grainhold-hall', warpId: 'entrance' } },
    {
      id: 'farmhouse-door',
      x: 5,
      y: 23,
      exit: 'down',
      to: { areaId: 'grainhold-farmhouse', warpId: 'entrance' },
    },
    { id: 'mill-door', x: 12, y: 5, exit: 'down', to: { areaId: 'grainhold-mill', warpId: 'entrance' } },
  ],
  seams: [
    { edge: 'left', areaId: 'harvest-lane', offset: 0, range: [13, 18] },
    { edge: 'right', areaId: 'quarry-track', offset: 0, range: [13, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'grainhold-ploughwife', x: 11, y: 21, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'grainhold-dairymaid', x: 41, y: 7, facing: 'left' },
    pickup(42, 1, 'meadow-orb', { qty: 2 }),
    { kind: 'sign', id: 'town-sign', x: 2, y: 12, text: 'Grainhold.' },
    { kind: 'sign', id: 'hall-sign', x: 36, y: 27, text: 'Grainhold Hall: fighting.' },
    { kind: 'sign', id: 'co-op-sign', x: 36, y: 11, text: 'Co-op: sand soles for the quarry road.' },
    { kind: 'item', id: 'treads-crate', x: 38, y: 12, itemId: 'dune-treads' },
    { kind: 'npc', id: 'co-op-clerk', x: 39, y: 12, facing: 'left' },
    { kind: 'sign', id: 'fair-sign', x: 25, y: 19, text: 'Harvest-fair ground.' },
    { kind: 'npc', id: 'grainhold-farmer', x: 20, y: 8, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'grainhold-kid', x: 27, y: 23, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'grainhold-herder', x: 32, y: 24, facing: 'down' },
    { kind: 'npc', id: 'grainhold-miller', x: 13, y: 7, facing: 'down' },
    { kind: 'npc', id: 'grainhold-beekeeper', x: 19, y: 17, facing: 'left', wander: { radius: 2 } },
    { kind: 'sign', id: 'mill-sign', x: 11, y: 7, text: 'Grainhold mill. The pond turns the wheel.' },
    {
      kind: 'sign',
      id: 'plough-sign',
      x: 8,
      y: 21,
      text: 'An empty plough. The harness lies in the furrow, still buckled.',
    },
  ],
  spawn: { x: 20, y: 11, facing: 'down' },
});

/** The mending house (red roof) and the store (blue roof): track WD-iron-capital, `content/_lib/services.ts`. */
export const AREA = withServices(TOWN, { care: { x: 12, y: 13 }, store: { x: 28, y: 4 } });
