/**
 * Emberroot (world-regions draft §9; track TOWNLIFE-first-wilds): the forge town on a cooled lava
 * flow, east of Wayhearth. Its heart is the Old Hearth, a sunken crater whose vent the Order has
 * kept burning since before the roads; the road from Wayhearth crosses the lava channel on a
 * basalt causeway and bends south round the crater. The fire hall stands on a basalt shelf to
 * the north-east; the smithies line the north-west bank of the lava; the fleet's survey crew has
 * fenced off the vent field in the south-east (the town quest, `world/quests.ts`).
 */

import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'emberroot',
  regionId: 'first-wilds',
  kind: 'town',
  name: 'Emberroot',
  climate: 'hot',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'lllllllllllMMlllllllllllllllllllllllllllllllllll',
    'lbblllbbllMMbllllbbbbbbbbbbbbbbbbbbbbbllllbbllll',
    'llbbbbbbbbMMbbbbbbbbbbbbbbbbbbbbbbLLLLLLLLLLLbbl',
    'lbUUUUUUbbbMMUUUUbbbbbbbbbbbbbbbbbLLLLLLLLLLLbll',
    'lbUUUUUUbbMMbUUUUbbbbbbbbbbbbbbbbbLLLLLLLLLLLbbl',
    'llUUUUUU*bMMbUUUUbbbbblllllbbbbbbbLLLLLLLLLLLbbl',
    'lbUUDUUUbbbM*bbbbbbblllPPPlllbbbbbLLLLLLLLLLLbll',
    'lbbbbbbbbbMMbbbbbbbllPPPPPPPllbbbbLLLLLDLLLLLbbl',
    'llbbbbbbbbMMbbbbbbl*PPPPPPPPP*lbbbbbbb___bbbbbbl',
    'lbbbbbbbbbbMMbbbbblPPvPPPPPvPPlbblbbbb___bbbblbl',
    'lbbbbbbbbbMMbbbbbllPPPPP*PPPPPllblbbbb___bbbblll',
    'llbbbbbbbbMMbbbbbblPPPPPPPPPPPlbblbbbb___bbbblbl',
    'lbbbbbbbbbbMMbbbbbllPPvPPPvPPllbblbbbb___bbbbbbl',
    'lbbbbbbbbbMMbbbbbbbl*PPPPPPP*lbbblbbbb___bbzzzbl',
    'lbbbbbbbbbbbbbbbbbbblllPPPlllbbbbbbbbb___bbbbbbl',
    '_________________bbbbblPPPlbbbbb________________',
    '_________________bbbbbbPPPbbbbbb________________',
    '_________________bbbbbbPPPbbbbbb________________',
    'lbbbbbbbbbbbbb_____________________bbbbbbbbbbbbl',
    'lbbbbbbbbMMMbb_____________________bbbbbbbbbbbbl',
    'lbbbbbbbbMMMbb_____________________bbbbbbbbUUUbl',
    'lbbbbbbbbMMMbbbbbbbbbbbbbbbbbbbbbbbbUUUUUUbUUUll',
    'llbbbbbbbMMMbbbbbbbbbbbbbbbbbbbbbbbbUUUUUUbUUUbl',
    'lbbMMMMMMMMMbbbUUUUUbbbbbbbbbbbbbbbbUUUUUUbUUUbl',
    'lbbMMMMMMMMMbbbUUUUUbbbbbbbbbbbbbbbbUUUUUUbbbbll',
    'lbbMMMMMMMMMbbbUUUUUbbbbbbbbbbbbbQQQQQbQQQQQQbbl',
    'llMMMMMMMbMMbbbbbbbbbbbbbbbbbbbbbQbbbbbbbbbbQbbl',
    'lbMMMMMMMbbbbbbbbbbbbbbbbbbbbbbbbQbbvbbvbbbbQbll',
    'lbMMMMMMMbbbbbbbbbbbbbbbbbbbbbbbbQbvbbbKbvbbQbbl',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbl',
    'llbbllbblllbbbbbllbbbbbbbbbbllbbbblllbbllbblbbll',
    'llllllllllllllllllllllllllllllllllllllllllllllll',
  ],
  overhead: [
    '                                                ',
    '                                                ',
    '                                  rrrrrrrrrrr   ',
    '  tttttt     tttt                 rrrrrrrrrrr   ',
    '  tttttt     tttt                 rrrrrrrrrrr   ',
    '  tttttt                          rrrrrrrrrrr   ',
    '                                  rrrrrrrrrrr   ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                           ttt  ',
    '                                    tttttt ttt  ',
    '                                    tttttt ttt  ',
    '               ttttt                tttttt      ',
    '               ttttt                            ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
  ],
  warps: [
    { id: 'hall-door', x: 39, y: 7, to: { areaId: 'emberroot-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'forge-door', x: 4, y: 6, to: { areaId: 'emberroot-forge', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'wayhearth', offset: -4, range: [15, 18] },
    { edge: 'right', areaId: 'cinderfall-road', offset: 0, range: [15, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'emberroot-hall-watcher', x: 41, y: 9, facing: 'left' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 2,
      y: 14,
      text: 'Emberroot: where the old fire still warms the roots. The hall is up on the north-east shelf.',
    },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 37,
      y: 9,
      text: 'Emberroot Hall: fire, and the philosophy of kindling.',
    },
    { kind: 'npc', id: 'emberroot-keeper', x: 26, y: 16, facing: 'down' },
    { kind: 'npc', id: 'ember-wayfarer', x: 30, y: 16, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'emberroot-order-warden', x: 24, y: 8, facing: 'down' },
    { kind: 'npc', id: 'emberroot-ash-kid', x: 7, y: 20, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'emberroot-vent-forager', x: 29, y: 27, facing: 'left', wander: { radius: 2 } },
    {
      kind: 'sign',
      id: 'hearth-sign',
      x: 22,
      y: 16,
      text: 'The Old Hearth: the Order’s wardens have kept this vent warm since before the roads.',
    },
    { kind: 'sign', id: 'lookout-sign', x: 12, y: 24, text: 'Lava lookout. Admire it from the path.' },
    {
      kind: 'sign',
      id: 'survey-sign',
      x: 32,
      y: 25,
      text: 'IRON FLEET SURVEY. Vent capped for measurement. Keep out, kindly.',
    },
    // The forge-keeper's quest (track TOWNLIFE-first-wilds): the surveyor who capped the vent.
    { kind: 'npc', id: 'emberroot-forge-keeper', x: 9, y: 7, facing: 'down' },
    { kind: 'npc', id: 'emberroot-surveyor-pell', x: 38, y: 27, facing: 'up' },
    pickup(12, 1, 'clearwater-drops', { qty: 2, hidden: true }),
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});

/** The mending house by the west causeway and the store south of the road (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 2, y: 9 }, store: { x: 25, y: 21 } });
