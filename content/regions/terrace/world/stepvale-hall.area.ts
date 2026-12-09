/**
 * Stepvale Hall (track R2): the endurance hall's interior and door only. Its trainers and hall master
 * are a later track's; the dais at the north end is where the hall master will stand.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'stepvale-hall',
  regionId: 'terrace',
  kind: 'hall',
  name: 'Stepvale Hall',
  legend: TERRACE_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooovvvvvvoooo|',
    '|oooovvvvvvoooo|',
    '|1111oooooo1111|',
    '|1P11ommmmo11P1|',
    '|1111ommmmo1111|',
    '|1111oooooo1111|',
    '|1111oooooo1111|',
    '|1111oooooo1111|',
    '|1111oooooo1111|',
    '|1P11oooooo11P1|',
    '|1111oooooo1111|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 8,
      y: 13,
      to: {
        areaId: 'stepvale',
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
      text: 'Stepvale Hall: endurance. Outlast a team that heals and lulls.',
    },
    { kind: 'npc', id: 'trial-keeper', x: 10, y: 11, facing: 'left' },
  ],
  spawn: {
    x: 8,
    y: 12,
    facing: 'up',
  },
});
