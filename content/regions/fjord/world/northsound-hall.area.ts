/**
 * Northsound Hall (track R4): the doubles hall's interior and door only. Two daises stand
 * side by side for paired trainers; trainers and master are another track's.
 */
import { defineArea } from '../../../_lib';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'northsound-hall',
  regionId: 'fjord',
  kind: 'hall',
  name: 'Northsound Hall',
  legend: FJORD_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooUUUooooUUUoo|',
    '|ooUUUooooUUUoo|',
    '|oooooooooooooo|',
    '|ooooooGGoooooo|',
    '|oooXooGGooXooo|',
    '|ooooooGGoooooo|',
    '|ooooooGGoooooo|',
    '|ooooooGGoooooo|',
    '|oooXooGGooXooo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'northsound', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Northsound Hall: doubles.' },
    // The hall's trial teacher (track LEADERS-fjord, `hall-trials.ts`).
    { kind: 'npc', id: 'northsound-hall-teacher', x: 10, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
