/**
 * Fogwharf Hall (track R3): the coastal water hall's interior and door only. Its trainers and hall
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'fogwharf-hall',
  regionId: 'starwell',
  kind: 'hall',
  name: 'Fogwharf Hall',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||',
    '|99999vvvv99999|',
    '|99999vvvv99999|',
    '|90009999990009|',
    '|90009999990009|',
    '|90009999990009|',
    '|99999999999999|',
    '|99999999999999|',
    '|90009999990009|',
    '|90009999990009|',
    '|90009999990009|',
    '|99999999999999|',
    '|99999999999999|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'fogwharf', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 7,
      y: 11,
      text: 'Fogwharf Hall: coastal water, two at a time. Rain comes first.',
    },
    // The trial keeper (track LEADERS-starwell, `hall-trials.ts`): teaches the counter to the master's plan.
    { kind: 'npc', id: 'trial-keeper', x: 11, y: 12, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
