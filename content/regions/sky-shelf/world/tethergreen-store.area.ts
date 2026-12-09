/** Tethergreen's store (track TOWNLIFE-sky-shelf): its own plan, a shopper, a regular and a local detail. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'tethergreen',
    name: 'Tethergreen',
    tint: { floor: 0xe8dcc0, wall: 0xc8b490, mat: 0x8cb070 },
    ground: [
      'WWWWWWWWW',
      'WWWWWWWWW',
      'WSSfffSSW',
      'WfffffffW',
      'WkkkfkkkW',
      'WfffffffW',
      'WPfffffSW',
      'WWWWDWWWW',
    ],
    clerk: { x: 4, y: 4 },
    shopper: { x: 2, y: 6, facing: 'up' },
    regular: { x: 6, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'kite-rack',
      x: 7,
      y: 3,
      text: 'Kite string by the yard. “Shorter than last year,” says the tag.',
    },
  }),
);
