/** Driftmere's store (track TOWNLIFE-sky-shelf): its own plan, a shopper, a regular and a local detail. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'driftmere',
    name: 'Driftmere',
    tint: { floor: 0xe4d8b8, wall: 0x8aa06a, mat: 0xc8783a },
    ground: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WPPSSffSSPPW',
      'WffffffffffW',
      'WkkkkkfkkkkW',
      'WffffffffffW',
      'WPfPffffPfPW',
      'WffffffffffW',
      'WWWWWWDWWWWW',
    ],
    clerk: { x: 6, y: 4 },
    shopper: { x: 2, y: 7, facing: 'up' },
    regular: { x: 9, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: { id: 'cider-board', x: 10, y: 7, text: 'Cider board: “Press day Friday. Bring your own jug.”' },
  }),
);
