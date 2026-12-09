/** The harvest elder’s house: a stove, a rug, a shelf of a granddaughter’s crests. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'stepvale-elder-house',
    name: 'Harvest elder’s house',
    back: { area: 'stepvale', warp: 'elder-door' },
    ground: ['WWWWWWWWW', 'WSSgbgPPW', 'WgggggggW', 'WgmmmgxgW', 'WgmmmgggW', 'WgggggggW', 'WWWWDWWWW'],
    objects: [
      person('elder-hilde', 6, 4, 'left'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 1,
        y: 2,
        text: 'A row of crests on the shelf, all Marta’s. The first one is wonky.',
      },
    ],
  }),
);
