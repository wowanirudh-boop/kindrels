/**
 * The clock tower's keeper room (track TOWNLIFE-iron-capital): the bottom of the tower, all
 * gears, with the old broadcast horn on its mount in the middle. The horn can speak to every
 * district at once; it has not sounded since the old Assembly days.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'old-quarter-clock-tower',
    name: 'Clock tower',
    rows: [
      'xxxxxxxxxxx',
      'xMMMvvvMMMx',
      'xMMvvovvMMx',
      'xvvvvvvvvvx',
      'xSvvvvvvvux',
      'xvvvvvvvvvx',
      'xxxxxDxxxxx',
    ],
    back: { areaId: 'old-quarter', warpId: 'tower-door' },
    people: [{ id: 'tower-apprentice', x: 8, y: 3, facing: 'left' }],
    signs: [
      {
        id: 'horn-plaque',
        x: 4,
        y: 2,
        text: 'The broadcast horn. It speaks to every district at once. Silent since the old Assembly days.',
      },
      {
        id: 'winding-log',
        x: 2,
        y: 3,
        text: 'The winding log. One line a week for forty years, all in one hand.',
      },
    ],
  }),
);
