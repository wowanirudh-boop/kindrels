/**
 * Fogwharf's mending house (track TOWNLIFE-starwell): an L-shaped plank room on the quay, whale
 * bones in the corners and a resting mat in the bay window.
 */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('fogwharf', {
    ground: [
      '###############',
      '#H.....H#######',
      '#ddd.ddd#######',
      '#.......#....H#',
      '#.............#',
      '#........mmmm.#',
      '#........mmmm.#',
      '#.............#',
      '#H...........H#',
      '####D##########',
    ],
    healer: { x: 4, y: 2 },
    resident: { x: 6, y: 4, facing: 'left' },
    visitor: { x: 11, y: 3, facing: 'down' },
    coach: { x: 13, y: 6, facing: 'left' },
    notice: { x: 2, y: 8 },
    local: { x: 9, y: 3, text: 'Wet Kindrels dry by the window. Wet trainers dry by the stove.' },
  }),
);
