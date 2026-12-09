/** The scriptorium: shelves of chronicles, copying desks in rows, candles. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'mistcloister-scriptorium',
    name: 'Mistcloister scriptorium',
    back: { area: 'mistcloister', warp: 'scriptorium-door' },
    ground: [
      'WWWWWWWWWWWWW',
      'WSSSnSSSnSSSW',
      'WoooooooooooW',
      'WodoodoodoooW',
      'WoooooooooooW',
      'WodoodoodoooW',
      'WoooooooooooW',
      'WnoooooooooSW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      person('archivist', 10, 3, 'left'),
      person('copyist', 4, 6, 'up'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 2,
        y: 2,
        text: 'The Elder’s chronicle, open at the last page. It says: still asleep.',
      },
    ],
  }),
);
