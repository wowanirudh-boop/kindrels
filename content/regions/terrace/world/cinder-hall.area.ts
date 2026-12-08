/**
 * Cinder Hall (track R2): the fire hall's interior and door only. Its trainers and hall master
 * are a later track's; the dais at the north end is where the hall master will stand.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'cinder-hall',
  regionId: 'terrace',
  kind: 'hall',
  name: 'Cinder Hall',
  /** The hall's standing weather (track LEADERS-terrace): every battle inside is fought in it. */
  climateZones: [{ rect: [0, 0, 16, 14], climate: 'hot', weather: [{ weather: 'heat', weight: 1 }] }],
  legend: TERRACE_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooovvvvvvoooo|',
    '|oooovvvvvvoooo|',
    '|5555oooooo5555|',
    '|5555oooooo5555|',
    '|55P5oooooo5P55|',
    '|5555oooooo5555|',
    '|5555oooooo5555|',
    '|5555oooooo5555|',
    '|55P5oooooo5P55|',
    '|5555oooooo5555|',
    '|5555oooooo5555|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 8,
      y: 13,
      to: {
        areaId: 'cinder-gorge',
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
      text: 'Cinder Hall: the forge. The heat never leaves these walls.',
    },
    { kind: 'npc', id: 'trial-keeper', x: 10, y: 11, facing: 'left' },
  ],
  spawn: {
    x: 8,
    y: 12,
    facing: 'up',
  },
});
