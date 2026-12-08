/**
 * Wayspring's mending house (track TOWNLIFE-starwell): a caravanserai room, woven rugs down the
 * middle and two spring basins behind the healer's desk, fed from the courtyard spring.
 */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('wayspring', {
    ground: [
      '#############',
      '#P..Q...Q..P#',
      '#...........#',
      '#ddddd.ddddd#',
      '#...........#',
      '#.uuuuuuuuu.#',
      '#.uuuuuuuuu.#',
      '#Y.........Y#',
      '#...........#',
      '######D######',
    ],
    healer: { x: 6, y: 3 },
    resident: { x: 10, y: 4, facing: 'left' },
    visitor: { x: 2, y: 6, facing: 'right' },
    coach: { x: 10, y: 7, facing: 'left' },
    notice: { x: 1, y: 8 },
    local: {
      x: 1,
      y: 4,
      text: 'The basins fill from the way spring. Lower every week; we top them up by hand.',
    },
  }),
);
