/**
 * Starwell's mending house (track TOWNLIFE-starwell): a round room of ice-white tile lit by
 * astra crystals, a lens set in the floor that throws starlight on the resting mat.
 */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('starwell', {
    ground: [
      '#############',
      '###X.....X###',
      '##.........##',
      '#ddddd.ddddd#',
      '#...........#',
      '#X..aaaaa..X#',
      '#...aaOaa...#',
      '#...aaaaa...#',
      '##.........##',
      '###.......###',
      '######D######',
    ],
    healer: { x: 6, y: 3 },
    resident: { x: 10, y: 4, facing: 'left' },
    visitor: { x: 2, y: 4, facing: 'right' },
    coach: { x: 9, y: 8, facing: 'left' },
    notice: { x: 3, y: 9 },
    local: { x: 2, y: 7, text: 'The floor lens turns with the sky. Lie under it and count.' },
  }),
);
