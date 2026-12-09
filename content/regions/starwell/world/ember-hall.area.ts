/**
 * Ember Hall (track R3): the fire hall's interior and door only. Its trainers and hall
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'ember-hall',
  regionId: 'starwell',
  kind: 'hall',
  name: 'Ember Hall',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||',
    '|33333vvvv33333|',
    '|33333vvvv33333|',
    '|34443333334443|',
    '|34443333334443|',
    '|33333333333333|',
    '|33333333333333|',
    '|33333333333333|',
    '|34443333334443|',
    '|34443333334443|',
    '|33333333333333|',
    '|33333333333333|',
    '|33333333333333|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'ember-fields', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 7,
      y: 11,
      text: 'Ember Hall: fire. Burns and venom wear you down here.',
    },
    // The trial keeper (track LEADERS-starwell, `hall-trials.ts`): teaches the counter to the master's plan.
    { kind: 'npc', id: 'trial-keeper', x: 11, y: 12, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
