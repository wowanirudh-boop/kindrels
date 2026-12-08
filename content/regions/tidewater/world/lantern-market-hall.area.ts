/**
 * Lantern Market Hall (track R1): the electric hall's interior and door only. The electric hall: coils and charged plates on a barge deck.
 * Its trainers and hall master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'lantern-market-hall',
  regionId: 'tidewater',
  kind: 'hall',
  name: 'Lantern Market Hall',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooooovvvvooooo|',
    '|o111ovvvvo111o|',
    '|o111oo22oo111o|',
    '|o111oo22oo111o|',
    '|oooooo22oooooo|',
    '|oooooo22oooooo|',
    '|oooooo22oooooo|',
    '|o222oo22oo222o|',
    '|o222oo22oo222o|',
    '|o222oo22oo222o|',
    '|oooooo22oooooo|',
    '|oooooo22oooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'lantern-market', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial guide (track LEADERS-tidewater, `./hall-trials.ts`).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Lantern Market Hall: electric.' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
