/**
 * Fogwharf's lighthouse (track TOWNLIFE-starwell): the keeper's round room at the foot of the
 * tower, the lamp's spare lenses on the shelves and the log of every ship the fog turned back.
 */
import { defineArea } from '../../../_lib';
import { landmarkRoom } from './interiors';

export const AREA = defineArea(
  landmarkRoom('fogwharf', {
    id: 'fogwharf-lighthouse',
    name: 'Lighthouse',
    door: 'lighthouse-door',
    ground: ['#########', '##..O..##', '#.......#', '#S.....S#', '#.......#', '##.....##', '####E####'],
    npcs: [{ id: 'bell-ringer', x: 6, y: 2, facing: 'left' }],
    signs: [
      {
        id: 'fog-log',
        x: 2,
        y: 2,
        text: 'The fog log. Ships turned back this year: nine. Airships seen inland, over the fog: forty.',
      },
    ],
  }),
);
