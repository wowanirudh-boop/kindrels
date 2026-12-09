/**
 * Mirror Lake Hall (track R8): the ice hall's interior and door only. Its trainers and master
 * are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'mirror-lake-hall',
  regionId: 'first-wilds',
  kind: 'hall',
  name: 'Mirror Lake Hall',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '||||||||||||||||',
    '|3333VVVVVV3333|',
    '|3333VVVVVV3333|',
    '|333333OO333333|',
    '|3pp333OO333pp3|',
    '|333333OO333333|',
    '|333333OO333333|',
    '|333333OO333333|',
    '|3pp333OO333pp3|',
    '|333333OO333333|',
    '|333333OO333333|',
    '|333333OO333333|',
    '|333333OO333333|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'mirror-lake', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial keeper (track LEADERS-first-wilds; script in ./hall-trials.ts).
    { kind: 'npc', id: 'mirror-lake-hall-trial-keeper', x: 10, y: 11, facing: 'left' },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 5,
      y: 11,
      text: 'Mirror Lake Hall: ice, and the philosophy of reflection.',
    },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
