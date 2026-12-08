/**
 * The old copper mine (track R4; world-regions draft §3.7): under Heather Moor. The lit
 * antechamber has the Survey Pick and a sign; rail corridors lead into DARK galleries (the Glow
 * Lantern) and a dig chamber with five dig spots. One entrance only, the mine head on the moor.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'copper-mine',
  regionId: 'fjord',
  kind: 'underground',
  name: 'Old copper mine',
  climate: 'plains',
  legend: FJORD_LEGEND,
  ground: [
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
    'OOOOOOOOOOOOOddddddddddddddddOddddddddddOOOO',
    'OOOOOOOOOOOOOddddddddddddddddOddddddddddOOOO',
    'OOOOOOOOOOOOOddddddddddddddddOdd%dddd%ddOOOO',
    'OOOOOOOOOOOOOddd::::::::::dddOddddddddddOOOO',
    'OOOOOOOOOOOOOddd::::::::::dddOddddddddddOOOO',
    'OOOOOOOOOOOOOddd::::::::::dddOd%dddddd%dOOOO',
    'OOOOOOOOOOOOOddd::::::::::dddOddddd%ddddOOOO',
    'OOOOOOOOOOOOOddd::::::::::dddOddddddddddOOOO',
    'OOOOOOOOOOOOOddddddddddddddddOOOOOdddOOOOOOO',
    'OOOOOOOOOOOOOddddddddddddddddOOOOOdddOOOOOOO',
    'OOOOOOOOOOOOOOOOOOMMOOOOOOOOOOOOOOdddOOOOOOO',
    'OOffffffffffOOOOOOMMOOOOOOddddddddddddddOOOO',
    'OOffffffffffOOOOOOMMOOOOOOddddddddddddddOOOO',
    'OOffffffffffOOOOOOMMOOOOOOdd::::::::::ddOOOO',
    'OOffffffffffMMMMMMMMMMMMMMdd::::::::::ddOOOO',
    'OOffffffffffMMMMMMMMMMMMMMdd::::::::::ddOOOO',
    'OOffffffffffOOOOOOOOOOOOOOdd::::::::::ddOOOO',
    'OOffffffffffOOOOOOOOOOOOOOddddddddddddddOOOO',
    'OOffffffffffOOOOOOOOOOOOOOddddddddddddddOOOO',
    'OOOOOOuOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
    'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
  ],
  warps: [{ id: 'entrance', x: 6, y: 22, to: { areaId: 'heather-moor', warpId: 'mine-door' }, exit: 'up' }],
  objects: [
    { kind: 'item', id: 'pick', x: 4, y: 16, itemId: 'survey-pick' },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 8,
      y: 15,
      text: 'Beyond this chamber the galleries are dark.',
    },
    { kind: 'sign', id: 'rail-sign', x: 14, y: 17, text: 'Old copper workings. Keep to the rails.' },
    { kind: 'dig', id: 'dig-1', x: 32, y: 5 },
    { kind: 'dig', id: 'dig-2', x: 37, y: 5 },
    { kind: 'dig', id: 'dig-3', x: 38, y: 8 },
    { kind: 'dig', id: 'dig-4', x: 31, y: 8 },
    { kind: 'dig', id: 'dig-5', x: 35, y: 9 },
    // NPC-REGION: living NPCs and pickups.
    pickup(13, 3, 'deep-salve'),
    pickup(2, 21, 'keen-orb', { qty: 2, hidden: true }),
  ],
  habitats: [
    { habitatId: 'copper-mine-galleries', rect: [16, 6, 10, 5] },
    { habitatId: 'copper-mine-galleries', rect: [28, 16, 10, 4] },
    { habitatId: 'copper-mine-dig', rect: [30, 3, 10, 8] },
  ],
  spawn: { x: 6, y: 21, facing: 'up' },
});
