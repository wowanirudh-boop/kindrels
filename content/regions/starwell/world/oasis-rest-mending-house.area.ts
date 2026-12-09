/**
 * Oasis Rest's mending house (track TOWNLIFE-starwell): a long, cool room round two shade pools,
 * palms in the corners. The healer works across the pools from the door.
 */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('oasis-rest', {
    ground: [
      '###############',
      '#Y....QQQ....Y#',
      '#dddddd.dddddd#',
      '#.............#',
      '#..ppp...ppp..#',
      '#..ppp.m.ppp..#',
      '#......m......#',
      '#Y.....m.....Y#',
      '#######D#######',
    ],
    healer: { x: 7, y: 2 },
    resident: { x: 12, y: 3, facing: 'left' },
    visitor: { x: 2, y: 5, facing: 'right' },
    coach: { x: 12, y: 6, facing: 'left' },
    notice: { x: 1, y: 3 },
    local: { x: 9, y: 6, text: 'The shade pools are filled from the town well. Please do not swim.' },
  }),
);
