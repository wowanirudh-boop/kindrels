/** Saltstair's store (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './rooms';

export const AREA = defineArea(
  storeRoom({
    town: 'saltstair',
    name: 'Saltstair',
    ground: [
      'WWWWWWWWWWWWWW',
      'WSSffxxffSSffW',
      'WffffffffffffW',
      'WfkkkkfkkkkkfW',
      'WffffffffffffW',
      'WffxxffffmmffW',
      'WWWWWWWDWWWWWW',
    ],
    clerk: { x: 6, y: 3, facing: 'down' },
    shopper: { x: 12, y: 4, facing: 'left' },
    notice: { x: 1, y: 2 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 12,
        y: 2,
        text: 'Dried fish hang in rows. A note says: for people, not Kindrels.',
      },
    ],
  }),
);
