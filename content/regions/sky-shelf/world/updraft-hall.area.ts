/**
 * Updraft Hall (air): interior and door only. Hall trainers and the hall master are later tracks'; the dais at
 * the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'updraft-hall',
  regionId: 'sky-shelf',
  kind: 'hall',
  name: 'Updraft Hall',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '||||||||||||||||',
    '|_____vvvv_____|',
    '|_____vvvv_____|',
    '|__P________P__|',
    '|______yy______|',
    '|______________|',
    '|____y____y____|',
    '|______________|',
    '|__P________P__|',
    '|______yy______|',
    '|______________|',
    '|______________|',
    '|______________|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'driftmere', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Updraft Hall: air.' },
    // The hall trial's guide (track LEADERS-sky-shelf; script in ./hall-trials.ts).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
