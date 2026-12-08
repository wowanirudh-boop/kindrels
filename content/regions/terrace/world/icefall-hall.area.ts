/**
 * Icefall Hall (track R2): the ice and terra hall's interior and door only. Its trainers and hall master
 * are a later track's; the dais at the north end is where the hall master will stand.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'icefall-hall',
  regionId: 'terrace',
  kind: 'hall',
  name: 'Icefall Hall',
  /** The hall's standing weather (track LEADERS-terrace): every battle inside is fought in it. */
  climateZones: [{ rect: [0, 0, 16, 14], climate: 'cold', weather: [{ weather: 'snow', weight: 1 }] }],
  legend: TERRACE_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooovvvvvvoooo|',
    '|oooovvvvvvoooo|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|3333oooooommmm|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 8,
      y: 13,
      to: {
        areaId: 'icefall-pass',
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
      text: 'Icefall Hall: footing. Snow all year; mind every switch.',
    },
    { kind: 'npc', id: 'trial-keeper', x: 10, y: 11, facing: 'left' },
  ],
  spawn: {
    x: 8,
    y: 12,
    facing: 'up',
  },
});
