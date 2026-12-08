/**
 * Nightwatch Hall (track R3): the night battlefield hall's interior and door only. Its trainers and hall
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'nightwatch-hall',
  regionId: 'starwell',
  kind: 'hall',
  name: 'Nightwatch Hall',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||',
    '|qqqqqvvvvqqqqq|',
    '|qrqqqvvvvqqqrq|',
    '|qqqqqqqqqqqqqq|',
    '|qqqqqqqqqqqqqq|',
    '|qqqqqqqqqqqqqq|',
    '|qrqqqqqqqqqqrq|',
    '|qqqqqqqqqqqqqq|',
    '|qqqqqqqqqqqqqq|',
    '|qqqqqqqqqqqqqq|',
    '|qrqqqqqqqqqqrq|',
    '|qqqqqqqqqqqqqq|',
    '|qqqqqqqqqqqqqq|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'oasis-rest', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 7,
      y: 11,
      text: 'Nightwatch Hall: night battlefield. Do not sleep on guard.',
    },
    // The trial keeper (track LEADERS-starwell, `hall-trials.ts`): teaches the counter to the master's plan.
    { kind: 'npc', id: 'trial-keeper', x: 11, y: 12, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
