/**
 * Starwell's store (track TOWNLIFE-starwell): instrument shelves and astra crystals, the corners
 * cut round like the dome's.
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('starwell', {
    ground: [
      '#############',
      '##SSS...SSS##',
      '#...........#',
      '#kkkkk.kkkkk#',
      '#...........#',
      '#X..S...S..X#',
      '#...S...S...#',
      '#...........#',
      '##.........##',
      '######D######',
    ],
    clerk: { x: 6, y: 3 },
    shopper: { x: 9, y: 7, facing: 'up' },
    regular: { x: 2, y: 7, facing: 'right' },
    notice: { x: 1, y: 4 },
    local: { x: 10, y: 8, text: 'Spare lens caps, star charts (copies), orbs. Ask before touching.' },
  }),
);
