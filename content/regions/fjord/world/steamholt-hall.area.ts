/**
 * Steamholt Hall (track R4): the fire hall's interior and door only. Braziers line the walls;
 * trainers and master are another track's.
 */
import { defineArea } from '../../../_lib';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'steamholt-hall',
  regionId: 'fjord',
  kind: 'hall',
  name: 'Steamholt Hall',
  legend: FJORD_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooooUUUUooooo|',
    '|oQoooUUUUoooQo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '|oQooooooooooQo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '|oQooooooooooQo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'steamholt', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Steamholt Hall: fire.' },
    // The hall's trial teacher (track LEADERS-fjord, `hall-trials.ts`).
    { kind: 'npc', id: 'steamholt-hall-teacher', x: 10, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
