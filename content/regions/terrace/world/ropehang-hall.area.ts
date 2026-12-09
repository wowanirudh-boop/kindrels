/**
 * Ropehang Hall (track R2): the air hall's interior and door only. Its trainers and hall master
 * are a later track's; the dais at the north end is where the hall master will stand.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'ropehang-hall',
  regionId: 'terrace',
  kind: 'hall',
  name: 'Ropehang Hall',
  /** The hall's standing weather (track LEADERS-terrace): every battle inside is fought in it. */
  climateZones: [{ rect: [0, 0, 16, 14], climate: 'plains', weather: [{ weather: 'wind', weight: 1 }] }],
  legend: TERRACE_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooovvvvvvoooo|',
    '|oooovvvvvvoooo|',
    '|4444oooooo4444|',
    '|4P44oooooo44P4|',
    '|4444oooooo4444|',
    '|4444oooooo4444|',
    '|4444oooooo4444|',
    '|4444oooooo4444|',
    '|4444oooooo4444|',
    '|4P44oooooo44P4|',
    '|4444oooooo4444|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 8,
      y: 13,
      to: {
        areaId: 'ropehang',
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
      text: 'Ropehang Hall: the bridge. The wind never drops in here.',
    },
    { kind: 'npc', id: 'trial-keeper', x: 10, y: 11, facing: 'left' },
  ],
  spawn: {
    x: 8,
    y: 12,
    facing: 'up',
  },
});
