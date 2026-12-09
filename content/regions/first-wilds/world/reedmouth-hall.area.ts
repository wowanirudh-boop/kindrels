/**
 * Reedmouth Hall (track R8): the water hall's interior and door only. Its trainers and master
 * are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'reedmouth-hall',
  regionId: 'first-wilds',
  kind: 'hall',
  name: 'Reedmouth Hall',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '||||||||||||||||',
    '|4444VVVVVV4444|',
    '|4444VVVVVV4444|',
    '|444444OO444444|',
    '|4pp444OO444pp4|',
    '|444444OO444444|',
    '|444444OO444444|',
    '|444444OO444444|',
    '|4pp444OO444pp4|',
    '|444444OO444444|',
    '|444444OO444444|',
    '|444444OO444444|',
    '|444444OO444444|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'reedmouth', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial keeper (track LEADERS-first-wilds; script in ./hall-trials.ts).
    { kind: 'npc', id: 'reedmouth-hall-trial-keeper', x: 10, y: 11, facing: 'left' },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 5,
      y: 11,
      text: 'Reedmouth Hall: water, and the philosophy of patience.',
    },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
