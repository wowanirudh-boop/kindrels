/** Stepvale's store (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './rooms';

export const AREA = defineArea(
  storeRoom({
    town: 'stepvale',
    name: 'Stepvale',
    ground: [
      'WWWWWWWWWWWW',
      'WSSSSffSSSSW',
      'WffffffffffW',
      'WffkkkfkkkfW',
      'WffffffffffW',
      'WxxffmmffSSW',
      'WWWDWWWWWWWW',
    ],
    clerk: { x: 6, y: 3, facing: 'down' },
    shopper: { x: 1, y: 4, facing: 'right' },
    notice: { x: 10, y: 2 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 10,
        y: 4,
        text: 'A climbing rope hangs on a hook. A tag says: ask the rope-warden.',
      },
    ],
  }),
);
