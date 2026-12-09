/**
 * Canyonmouth's store (track TOWNLIFE-starwell): a wide cave shop with rope and rock on its
 * shelves, the counter set off to the right.
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('canyonmouth', {
    ground: [
      '##############',
      '##SSS....SSS##',
      '#............#',
      '#kkkkkkk.kkkk#',
      '#............#',
      '#.F........F.#',
      '#..x......x..#',
      '#............#',
      '########D#####',
    ],
    clerk: { x: 8, y: 3 },
    shopper: { x: 5, y: 7, facing: 'up' },
    regular: { x: 2, y: 6, facing: 'right' },
    notice: { x: 1, y: 4 },
    local: { x: 12, y: 7, text: 'Helmets are not for sale. They are free. Wear one.' },
  }),
);
