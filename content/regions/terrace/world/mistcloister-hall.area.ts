/**
 * Mistcloister Hall (track R2): the fighting and psychic hall's interior and door only. Its trainers and hall master
 * are a later track's; the dais at the north end is where the hall master will stand.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'mistcloister-hall',
  regionId: 'terrace',
  kind: 'hall',
  name: 'Mistcloister Hall',
  legend: TERRACE_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooovvvvvvoooo|',
    '|oooovvvvvvoooo|',
    '|2222oooooo2222|',
    '|2P22oooooo22P2|',
    '|2222oooooo2222|',
    '|2222oooooo2222|',
    '|2222oooooo2222|',
    '|2222oooooo2222|',
    '|2222oooooo2222|',
    '|2P22oooooo22P2|',
    '|2222oooooo2222|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 8,
      y: 13,
      to: {
        areaId: 'mistcloister',
        warpId: 'hall-door',
      },
      exit: 'up',
    },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 5,
      y: 11,
      text: 'Mistcloister Hall: discipline. Strike before the second breath.',
    },
    { kind: 'npc', id: 'trial-keeper', x: 10, y: 11, facing: 'left' },
  ],
  spawn: {
    x: 8,
    y: 12,
    facing: 'up',
  },
});
