/**
 * Canyonmouth Hall (track R3): the rock and terra hall's interior and door only. Its trainers and hall
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'canyonmouth-hall',
  regionId: 'starwell',
  kind: 'hall',
  name: 'Canyonmouth Hall',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||',
    '|11111vvvv11111|',
    '|11111vvvv11111|',
    '|12211111111221|',
    '|11111111111111|',
    '|11111111111111|',
    '|11111111111111|',
    '|11111111111111|',
    '|12111111111121|',
    '|11111111111111|',
    '|11121111112111|',
    '|11111111111111|',
    '|11111111111111|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'canyonmouth', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 7,
      y: 11,
      text: 'Canyonmouth Hall: rock and terra. The walls heal; break them fast.',
    },
    // The trial keeper (track LEADERS-starwell, `hall-trials.ts`): teaches the counter to the master's plan.
    { kind: 'npc', id: 'trial-keeper', x: 11, y: 12, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
