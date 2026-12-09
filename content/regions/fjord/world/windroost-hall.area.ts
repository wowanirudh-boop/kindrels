/**
 * Wind Roost Hall (track R4): the air hall's interior and door only. A pale wind-swept floor
 * between slender pillars; trainers and master are another track's.
 */
import { defineArea } from '../../../_lib';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'windroost-hall',
  regionId: 'fjord',
  kind: 'hall',
  name: 'Wind Roost Hall',
  legend: FJORD_LEGEND,
  ground: [
    '||||||||||||||||',
    '|EEEEEUUUUEEEEE|',
    '|EEEEEUUUUEEEEE|',
    '|EEXEEEEEEEEXEE|',
    '|EEEEEEEEEEEEEE|',
    '|EEEEEEEEEEEEEE|',
    '|EEXEEEEEEEEXEE|',
    '|EEEEEEEEEEEEEE|',
    '|EEEEEEEEEEEEEE|',
    '|EEXEEEEEEEEXEE|',
    '|EEEEEEEEEEEEEE|',
    '|EEEEEEEEEEEEEE|',
    '|EEEEEEEEEEEEEE|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'cliff-walk', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Wind Roost Hall: air.' },
    // The hall's trial teacher (track LEADERS-fjord, `hall-trials.ts`).
    { kind: 'npc', id: 'windroost-hall-teacher', x: 10, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
