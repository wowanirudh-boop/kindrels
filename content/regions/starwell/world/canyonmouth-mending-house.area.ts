/**
 * Canyonmouth's mending house (track TOWNLIFE-starwell): cut into the red wall, narrow and deep,
 * with rock columns left standing to hold the roof and old bones found in the digging.
 */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('canyonmouth', {
    ground: [
      '###########',
      '##.F...F.##',
      '#.........#',
      '#dddd.dddd#',
      '#.........#',
      '##.......##',
      '#..#...#..#',
      '#.........#',
      '#mmm...mmm#',
      '#.........#',
      '##.......##',
      '#####D#####',
    ],
    healer: { x: 5, y: 3 },
    resident: { x: 8, y: 4, facing: 'left' },
    visitor: { x: 2, y: 8, facing: 'right' },
    coach: { x: 8, y: 7, facing: 'left' },
    notice: { x: 1, y: 9 },
    local: { x: 1, y: 2, text: 'Dug out of this wall in the first year: two old bones. They stay.' },
  }),
);
