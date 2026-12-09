/** Stonecircle's mending house (track TOWNLIFE-first-wilds): drystone walls, two old stones kept indoors, the desk and the door off to the west side. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('stonecircle', 'Stonecircle', {
    floor: 'f',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WKfffQQQfffKW',
      'WfffffffffffW',
      'Wddd1dddddddW',
      'WfffffffffffW',
      'WP2fmmmmmf4PW',
      'WffffmmmmfffW',
      'W5fffffff3ffW',
      'WWWWDWWWWWWWW',
    ],
  }),
);
