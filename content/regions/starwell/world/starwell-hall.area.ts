/**
 * Starwell Hall (track R3): the astra and light hall's interior and door only. Its trainers and hall
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'starwell-hall',
  regionId: 'starwell',
  kind: 'hall',
  name: 'Starwell Hall',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||',
    '|55555vvvv55555|',
    '|55555vvvv55555|',
    '|55655555555655|',
    '|55555555555555|',
    '|55555566555555|',
    '|55555555555555|',
    '|55655555555655|',
    '|55555555555555|',
    '|55555555555555|',
    '|55556555565555|',
    '|55555555555555|',
    '|55555555555555|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'starwell', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 7,
      y: 11,
      text: 'Starwell Hall: astra and light. Never give the stars a free turn.',
    },
    // The trial keeper (track LEADERS-starwell, `hall-trials.ts`): teaches the counter to the master's plan.
    { kind: 'npc', id: 'trial-keeper', x: 11, y: 12, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
