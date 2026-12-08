/**
 * Grassreach's store (track TOWNLIFE-starwell): a farm store, seed trays in two blocks and
 * window boxes by the door.
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('grassreach', {
    ground: [
      '############',
      '#SSSS..SSSS#',
      '#..........#',
      '#kkkk.kkkkk#',
      '#..........#',
      '#.cc....cc.#',
      '#.cc....cc.#',
      '#..........#',
      '#P........P#',
      '#####D######',
    ],
    clerk: { x: 5, y: 3 },
    shopper: { x: 7, y: 7, facing: 'up' },
    regular: { x: 1, y: 7, facing: 'right' },
    notice: { x: 1, y: 4 },
    local: { x: 10, y: 7, text: 'Seed for sale after the harvest. Orbs and salves all year.' },
  }),
);
