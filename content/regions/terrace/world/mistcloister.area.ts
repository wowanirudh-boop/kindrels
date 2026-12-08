/**
 * Mistcloister (track R2; redrawn by track TOWNLIFE-terrace): the monastery in the cloud
 * forest. The pilgrims' stair climbs out of Cloudwood (south) into the forecourt, with the
 * mending house (red roof) west, the store (blue roof) east and lanterns along the way. North
 * of it the cloister is a walled square: its south gate opens onto a paved walk around the moss
 * court, where the elder grove's cloud trees ring the Patience Stone cairn and the Elder sleeps.
 * In the west wing the cellar stair goes down to the monastery cellars; in the north-east wing
 * is the scriptorium. Outside the walls, north-east, stands the hall (fighting and psychic),
 * reached from the east road to Ropehang. The bell tower stands west, at the forest's edge.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor, roofsOver, serviceDoors } from './build';
import { TERRACE_LEGEND } from './legend';

const GROUND = [
  'UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU',
  'U......................................U',
  'U..U...........................LLLLLLL.U',
  'U.....NNNNNNNNNNNNNNNNNNNNNNNN.LLLLLLL.U',
  'U.....NNNNNNNNNNNNNNNNNNNNNNNN.LLLLLLL.U',
  'U.NN..NN}_____________NNNNN}NN.LLLLLLL.U',
  'U.NN..NN_NNNN_________NNDNN_NN.LLLDLLL.U',
  'U.....NN_NNNN_______________NN...._....U',
  'U.....NN_NDNN_[U[U[[[[U[U[__NN...._....U',
  'U.....NN______U[[[[[[[[[[U__NN...._....U',
  'U.....NN______[[[[[88[[[[[__NN...._.U..U',
  'U.....NN______[[[[[88[[[[[__NN...._....U',
  'U.U...NN______U[[[[[[[[[[U__NN...._....U',
  'U.....NNkk_kk_[U[[[[[[[[U[__NN...._....U',
  'U.....NN____________________NN__________',
  'U.....NN}__________________}NN__________',
  'U...U.NNNNNNNNNNNN____NNNNNNNN__________',
  'U.....NNNNNNNNNNNN____NNNNNNNN__________',
  'U.............................__.......U',
  'U.........______________________.......U',
  'U.RRRRRRR.______________________.......U',
  'U.RRRRRRR.........____.......EEEEE.....U',
  'U.RRR!RRR...}...}.____.}...}.EEEEE.....U',
  'U.................____.......EE!EE.....U',
  'U............U....____.................U',
  'U.................____...............U.U',
  'U........U........uuuu.................U',
  'U..U..............____...U........U....U',
  'U.................uuuu.................U',
  'UUUUUUUUUUUUUUUUUU____UUUUUUUUUUUUUUUUUU',
];

const services = serviceDoors(
  { id: 'mistcloister', name: 'Mistcloister' },
  { x: 5, y: 22 },
  { x: 31, y: 23 },
);

const TOWN: AreaSource = {
  id: 'mistcloister',
  regionId: 'terrace',
  kind: 'town',
  name: 'Mistcloister',
  climate: 'forest',
  legend: TERRACE_LEGEND,
  ground: GROUND,
  overhead: roofsOver(GROUND),
  warps: [
    { id: 'hall-door', x: 34, y: 6, to: { areaId: 'mistcloister-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'cellar-door',
      x: 10,
      y: 8,
      to: { areaId: 'monastery-cellars', warpId: 'cellar-stair' },
      exit: 'down',
    },
    ...services.warps,
    homeDoor('scriptorium-door', 24, 6, 'mistcloister-scriptorium'),
  ],
  seams: [
    { edge: 'down', areaId: 'cloudwood', offset: 4, range: [18, 22] },
    { edge: 'right', areaId: 'ropehang', offset: -2, range: [14, 18] },
  ],
  objects: [
    ...services.signs,
    // Track NPC-REGION: a gift and a hidden find in the corner.
    { kind: 'npc', id: 'incense-keeper', x: 16, y: 15, facing: 'down' },
    pickup(38, 1, 'clearwater-drops', { hidden: true }),
    // Townsfolk.
    { kind: 'npc', id: 'prayer-novice', x: 13, y: 10, facing: 'right' },
    { kind: 'npc', id: 'tea-monk', x: 26, y: 11, facing: 'left' },
    { kind: 'npc', id: 'pilgrim', x: 24, y: 20, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'bell-ringer', x: 3, y: 7, facing: 'up' },
    { kind: 'npc', id: 'herbalist', x: 14, y: 24, facing: 'left' },
    { kind: 'npc', id: 'lamplighter', x: 36, y: 19, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'wood-carver', x: 15, y: 25, facing: 'right', wander: { radius: 1 } },
    // The lantern counter in the cloister's west walk.
    { kind: 'npc', id: 'cloister-monk', x: 10, y: 13, facing: 'down' },
    { kind: 'item', id: 'lantern-shelf', x: 12, y: 13, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'sign', id: 'town-sign', x: 17, y: 27, text: 'Mistcloister. The cloister gate is up the stair.' },
    { kind: 'sign', id: 'hall-sign', x: 33, y: 7, text: 'Mistcloister Hall: fighting and psychic.' },
    { kind: 'sign', id: 'cellar-sign', x: 9, y: 9, text: 'Monastery cellars.' },
    { kind: 'sign', id: 'elder-grove', x: 19, y: 12, text: 'The elder grove.' },
    { kind: 'sign', id: 'bell-tower', x: 1, y: 6, text: 'The bell tower. One bell, rung at dawn.' },
  ],
  spawn: { x: 19, y: 28, facing: 'up' },
};

export const AREA = defineArea(TOWN);
