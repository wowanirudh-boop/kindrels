/** The bakery on the steam-pool green: ovens fed by the pool’s warm pipe, flour sacks, a counter. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'barleygate-bakery',
    name: 'Barleygate bakery',
    back: { area: 'barleygate', warp: 'bakery-door' },
    ground: ['WWWWWWWWW', 'WbbSSxxSW', 'WgggggggW', 'WkkkgkkkW', 'WgggggggW', 'WgPgggPgW', 'WWWWDWWWW'],
    objects: [
      person('baker', 4, 3, 'down'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 1,
        y: 4,
        text: 'A slate: barley loaves, two a day each. Pilgrims eat free.',
      },
    ],
  }),
);
