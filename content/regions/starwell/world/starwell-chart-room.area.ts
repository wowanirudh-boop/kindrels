/**
 * The observatory's chart room in Starwell (track TOWNLIFE-starwell): the seismograph that counts
 * the crater's blasts, chart drawers along the walls and a lens for reading the old charts.
 */
import { defineArea } from '../../../_lib';
import { landmarkRoom } from './interiors';

export const AREA = defineArea(
  landmarkRoom('starwell', {
    id: 'starwell-chart-room',
    name: 'Chart room',
    door: 'chart-room-door',
    ground: [
      '#############',
      '#SSSS.M.SSSS#',
      '#...........#',
      '#.X..aaa..X.#',
      '#....aOa....#',
      '#....aaa....#',
      '#S.........S#',
      '######E######',
    ],
    npcs: [
      { id: 'seismograph-clerk', x: 5, y: 2, facing: 'down' },
      { id: 'chart-copyist', x: 9, y: 5, facing: 'left' },
    ],
    signs: [
      {
        id: 'seismograph',
        x: 7,
        y: 2,
        text: 'The seismograph. One tick for each blast at the crater. This month’s roll is nearly full.',
      },
    ],
  }),
);
