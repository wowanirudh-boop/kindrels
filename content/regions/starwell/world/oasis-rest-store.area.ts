/**
 * Oasis Rest's store (track TOWNLIFE-starwell): a narrow, deep date-seller's shop with two rows
 * of shelves and potted palms by the counter.
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('oasis-rest', {
    ground: [
      '###########',
      '#SSS...SSS#',
      '#.........#',
      '#kkkk.kkkk#',
      '#.........#',
      '#Y.......Y#',
      '#..S...S..#',
      '#..S...S..#',
      '#.........#',
      '#####D#####',
    ],
    clerk: { x: 5, y: 3 },
    shopper: { x: 6, y: 6, facing: 'up' },
    regular: { x: 1, y: 7, facing: 'right' },
    notice: { x: 1, y: 4 },
    local: { x: 9, y: 8, text: 'Dates by the basket. Water by the cup, free. Always free.' },
  }),
);
