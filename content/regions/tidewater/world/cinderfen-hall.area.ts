/**
 * Cinderfen Hall (track R1): the fire hall's interior and door only. The fire hall: lava channels and ember floor.
 * Its trainers and hall master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'cinderfen-hall',
  regionId: 'tidewater',
  kind: 'hall',
  name: 'Cinderfen Hall',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooooovvvvooooo|',
    '|o555ovvvvo555o|',
    '|o555oo66oo555o|',
    '|o555oo66oo555o|',
    '|oooooo66oooooo|',
    '|oooooo66oooooo|',
    '|oooooo66oooooo|',
    '|o666oo66oo666o|',
    '|o666oo66oo666o|',
    '|o666oo66oo666o|',
    '|oooooo66oooooo|',
    '|oooooo66oooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'cinderfen', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial guide (track LEADERS-tidewater, `./hall-trials.ts`).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Cinderfen Hall: fire.' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
