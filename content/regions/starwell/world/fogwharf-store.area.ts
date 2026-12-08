/**
 * Fogwharf's store (track TOWNLIFE-starwell): a wide, shallow chandlery, nets on the back wall,
 * coiled rope on the floor.
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('fogwharf', {
    ground: [
      '##############',
      '#H.SSSSSSSS.H#',
      '#kkkkkk.kkkkk#',
      '#............#',
      '#.mm......mm.#',
      '#............#',
      '#S..........S#',
      '#######D######',
    ],
    clerk: { x: 7, y: 2 },
    shopper: { x: 10, y: 5, facing: 'up' },
    regular: { x: 2, y: 5, facing: 'right' },
    notice: { x: 1, y: 3 },
    local: { x: 12, y: 3, text: 'Chandlery. Rope, tar, lamp oil, orbs. No star-stone, ever.' },
  }),
);
