/**
 * Starstone Hall (astra): interior and door only. Hall trainers and the hall master are later tracks'; the dais at
 * the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'starstone-hall',
  regionId: 'sky-shelf',
  kind: 'hall',
  name: 'Starstone Hall',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '||||||||||||||||',
    '|_____vvvv_____|',
    '|_q___vvvv___q_|',
    '|______________|',
    '|___q______q___|',
    '|______ee______|',
    '|______ee______|',
    '|_q____ee____q_|',
    '|______ee______|',
    '|______________|',
    '|______________|',
    '|______________|',
    '|______________|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'anchorrest', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Starstone Hall: astra.' },
    // The hall trial's guide (track LEADERS-sky-shelf; script in ./hall-trials.ts).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
