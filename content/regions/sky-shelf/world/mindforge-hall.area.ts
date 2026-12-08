/**
 * Mindforge Hall (psychic and metal): interior and door only. Hall trainers and the hall master are later tracks'; the dais at
 * the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'mindforge-hall',
  regionId: 'sky-shelf',
  kind: 'hall',
  name: 'Mindforge Hall',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '||||||||||||||||',
    '|_____vvvv_____|',
    '|_____vvvv_____|',
    '|_NNN______NNN_|',
    '|_NNN______NNN_|',
    '|_____eeee_____|',
    '|_____eeee_____|',
    '|_____eeee_____|',
    '|_NNN______NNN_|',
    '|_NNN______NNN_|',
    '|______________|',
    '|______________|',
    '|______________|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'lattice', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Mindforge Hall: psychic and metal.' },
    // The hall trial's guide (track LEADERS-sky-shelf; script in ./hall-trials.ts).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
