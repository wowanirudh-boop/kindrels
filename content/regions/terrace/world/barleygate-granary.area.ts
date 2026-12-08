/** The granary: grain bins along the back wall, sacks in the corners, the keeper’s ledger. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'barleygate-granary',
    name: 'Barleygate granary',
    back: { area: 'barleygate', warp: 'granary-door' },
    ground: [
      'WWWWWWWWWWWW',
      'WrrrrWrrrrrW',
      'WggggggggggW',
      'WxxggggggxxW',
      'WggggggggggW',
      'WxgggrrgggxW',
      'WggggggggggW',
      'WWWWWDWWWWWW',
    ],
    objects: [
      person('granary-keeper', 6, 4, 'down'),
      // The granary quest's find: the back bins, where the nibbler hides (`./scripts.ts`).
      { kind: 'sign', id: 'back-bins', x: 10, y: 2, text: 'The back bins. Chewed lids, and crumbs.' },
      {
        kind: 'sign',
        id: 'room-detail',
        x: 2,
        y: 6,
        text: 'Tooth marks on the bin lids. Small ones, and a great many.',
      },
    ],
  }),
);
