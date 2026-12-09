/**
 * Headwater Hall (track R1): the ice hall's interior and door only. The ice hall: ice pillars on frost floor.
 * Its trainers and hall master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'headwater-hall',
  regionId: 'tidewater',
  kind: 'hall',
  name: 'Headwater Hall',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooooovvvvooooo|',
    '|o777ovvvvo777o|',
    '|o777oo88oo777o|',
    '|o777oo88oo777o|',
    '|oooooo88oooooo|',
    '|oooooo88oooooo|',
    '|oooooo88oooooo|',
    '|o888oo88oo888o|',
    '|o888oo88oo888o|',
    '|o888oo88oo888o|',
    '|oooooo88oooooo|',
    '|oooooo88oooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'headwater-pass', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial guide (track LEADERS-tidewater, `./hall-trials.ts`).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Headwater Hall: ice.' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
