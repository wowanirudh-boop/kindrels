/**
 * Saltstair Hall (track R2): the adaptive hall's interior and door only. Its trainers and hall master
 * are a later track's; the dais at the north end is where the hall master will stand.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'saltstair-hall',
  regionId: 'terrace',
  kind: 'hall',
  name: 'Saltstair Hall',
  legend: TERRACE_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooovvvvvvoooo|',
    '|oooovvvvvvoooo|',
    '|6666oooooo6666|',
    '|6P66oooooo66P6|',
    '|6666oooooo6666|',
    '|66666666666666|',
    '|66666666666666|',
    '|mmmmoooooommmm|',
    '|mmmmoooooommmm|',
    '|mPmmoooooommPm|',
    '|6666oooooo6666|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 8,
      y: 13,
      to: {
        areaId: 'saltstair',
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
      text: 'Saltstair Hall: adaptation. The master answers every move.',
    },
    { kind: 'npc', id: 'trial-keeper', x: 10, y: 11, facing: 'left' },
  ],
  spawn: {
    x: 8,
    y: 12,
    facing: 'up',
  },
});
