/**
 * The keeper's well house in Oasis Rest (track TOWNLIFE-starwell): the town well under a roof,
 * a rope and bucket, and the gauge stick the keeper reads every morning. The town's trouble in
 * one room: the water line is a hand lower than last month.
 */
import { defineArea } from '../../../_lib';
import { landmarkRoom } from './interiors';

export const AREA = defineArea(
  landmarkRoom('oasis-rest', {
    id: 'oasis-rest-well-house',
    name: 'Well house',
    door: 'well-house-door',
    ground: ['#########', '#Y.....Y#', '#..ppp..#', '#..ppp..#', '#.......#', '#S.....S#', '####E####'],
    npcs: [{ id: 'well-apprentice', x: 6, y: 3, facing: 'left' }],
    signs: [
      {
        id: 'well-gauge',
        x: 2,
        y: 2,
        text: 'The gauge stick. Last spring’s line, this spring’s line: a hand apart.',
      },
    ],
  }),
);
