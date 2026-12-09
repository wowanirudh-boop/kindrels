/**
 * Emberroot Hall (track R8): the fire hall's interior and door only. Its trainers and master
 * are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'emberroot-hall',
  regionId: 'first-wilds',
  kind: 'hall',
  name: 'Emberroot Hall',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '||||||||||||||||',
    '|1111VVVVVV1111|',
    '|1111VVVVVV1111|',
    '|111111OO111111|',
    '|1**111OO111**1|',
    '|111111OO111111|',
    '|111111OO111111|',
    '|111111OO111111|',
    '|1**111OO111**1|',
    '|111111OO111111|',
    '|111111OO111111|',
    '|111111OO111111|',
    '|111111OO111111|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'emberroot', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial keeper (track LEADERS-first-wilds; script in ./hall-trials.ts).
    { kind: 'npc', id: 'emberroot-hall-trial-keeper', x: 10, y: 11, facing: 'left' },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 5,
      y: 11,
      text: 'Emberroot Hall: fire, and the philosophy of kindling.',
    },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
