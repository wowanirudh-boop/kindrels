/** Mirror Lake's store (track TOWNLIFE-first-wilds): a narrow ice-floored shop with lamps in the window and a fishing rack by the counter. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('mirror-lake', 'Mirror Lake', {
    floor: 'i',
    rows: [
      'WWWWWWWWWW',
      'WWWWWWWWWW',
      'WSSiiiXSSW',
      'WiiiiiiiiW',
      'Wkk1kkkkkW',
      'WiiiiiiiiW',
      'WNi2iii6iW',
      'WNiiiiiiiW',
      'W5iiiiiiiW',
      'WWWWWWDWWW',
    ],
    people: [{ id: 'mirror-lake-lamp-buyer', facing: 'left' }],
  }),
);
