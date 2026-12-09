/** Mirror Lake's mending house (track TOWNLIFE-first-wilds): ice-tiled and curtained against the cold, the desk and the door to the east. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('mirror-lake', 'Mirror Lake', {
    floor: 'i',
    rows: [
      'WWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWW',
      'WCiiiQQQQiiiCW',
      'WiiiiiiiiiiiiW',
      'Wdddddddd1dddW',
      'WiiiiiiiiiiiiW',
      'WC2iimmmmii4CW',
      'W5iiimmmm3iiiW',
      'WWWWWWWWWDWWWW',
    ],
    notice: 'Curtains closed after dark, please. Rest is free; you wake up here after a fall.',
  }),
);
