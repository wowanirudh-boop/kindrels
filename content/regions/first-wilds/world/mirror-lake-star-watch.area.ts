/** The Star Watch (track TOWNLIFE-first-wilds): a lamp-lit hut on the lake's north-west shore, its great lens turned to the sky. */
import { defineArea } from '../../../_lib';
import { homeRoom } from './interiors';

export const AREA = defineArea(
  homeRoom('mirror-lake-star-watch', 'mirror-lake', 'watch-door', 'The Star Watch', {
    floor: 'i',
    rows: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WCiiXXXiiCW',
      'WiiiiiiiiiW',
      'WiiiB6BiiiW',
      'WiiiiiiiiiW',
      'WSiirrriiSW',
      'W8iirrriiiW',
      'WWWWWDWWWWW',
    ],
    people: [{ id: 'mirror-lake-star-keeper', facing: 'down' }],
    sign: 'Log: the lake held 412 stars last night. The lamp held none.',
  }),
);
