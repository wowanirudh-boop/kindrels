/** Reedmouth's mending house (track TOWNLIFE-first-wilds): a stilt house of boards, nets hung to dry in the corners, the door at the west end. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('reedmouth', 'Reedmouth', {
    floor: 'b',
    rows: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WNbbQQQQbbNW',
      'WbbbbbbbbbbW',
      'Wdd1dddddddW',
      'WbbbbbbbbbbW',
      'W2bbmmmbbb4W',
      'WNbbmmmbbbbW',
      'W5bbbbb3bbbW',
      'WWWDWWWWWWWW',
    ],
    notice: 'Boards creak; Kindrels sleep through it. Rest is free; you wake up here after a fall.',
  }),
);
