/**
 * Twinstep Hall (combo): interior and door only. Hall trainers and the hall master are later tracks'; the dais at
 * the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'twinstep-hall',
  regionId: 'sky-shelf',
  kind: 'hall',
  name: 'Twinstep Hall',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '||||||||||||||||',
    '|_____vvvv_____|',
    '|_____vvvv_____|',
    '|______PP______|',
    '|______PP______|',
    '|__eee_PP_eee__|',
    '|__eee_PP_eee__|',
    '|__eee_PP_eee__|',
    '|______PP______|',
    '|______PP______|',
    '|______PP______|',
    '|______________|',
    '|______________|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'undershore', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Twinstep Hall: combo.' },
    // The hall trial's guide (track LEADERS-sky-shelf; script in ./hall-trials.ts).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
