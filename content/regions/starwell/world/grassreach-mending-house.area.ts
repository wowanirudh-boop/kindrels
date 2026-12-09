/**
 * Grassreach's mending house (track TOWNLIFE-starwell): a square farmhouse room with flower beds
 * and a sun-clock set into the floor, its gnomon a stone post.
 */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('grassreach', {
    ground: [
      '#############',
      '#P.P.....P.P#',
      '#...........#',
      '#ddddd.ddddd#',
      '#...........#',
      '#...sssss...#',
      '#P..ssxss..P#',
      '#...sssss...#',
      '#...........#',
      '#P.........P#',
      '######D######',
    ],
    healer: { x: 6, y: 3 },
    resident: { x: 10, y: 4, facing: 'left' },
    visitor: { x: 2, y: 8, facing: 'right' },
    coach: { x: 10, y: 8, facing: 'left' },
    notice: { x: 1, y: 4 },
    local: { x: 8, y: 9, text: 'The floor clock is three minutes slow, like the big one. We leave it be.' },
  }),
);
