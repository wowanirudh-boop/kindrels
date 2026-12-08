/**
 * Wayspring's store (track TOWNLIFE-starwell): a caravan trader's room, bolts of cloth on the
 * walls and a rug where the travellers sit to haggle.
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('wayspring', {
    ground: [
      '#############',
      '#SSS.....SSS#',
      '#...........#',
      '#kkkkk.kkkkk#',
      '#...........#',
      '#S.uuuuuuu.S#',
      '#S.........S#',
      '#...........#',
      '######D######',
    ],
    clerk: { x: 6, y: 3 },
    shopper: { x: 9, y: 6, facing: 'up' },
    regular: { x: 2, y: 7, facing: 'right' },
    notice: { x: 1, y: 4 },
    local: { x: 11, y: 7, text: 'Caravan prices: what the road charges, and not a mark more.' },
  }),
);
