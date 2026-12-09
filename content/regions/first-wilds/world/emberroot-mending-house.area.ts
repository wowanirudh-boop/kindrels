/** Emberroot's mending house (track TOWNLIFE-first-wilds): tall and narrow, warmed by two pairs of fire bowls, a long rug from the door to the desk. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('emberroot', 'Emberroot', {
    floor: 'e',
    rows: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WBeQQQQQeBW',
      'WeeeeeeeeeW',
      'Wdddd1ddddW',
      'WeeeeeeeeeW',
      'W2eerrreeeW',
      'WBeerrree4W',
      'WeeerrreeBW',
      'W5eeeee3eeW',
      'WWWWWDWWWWW',
    ],
    notice: 'Burns are mended free. Mind the bowls; they are older than the town.',
  }),
);
