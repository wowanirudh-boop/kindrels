/** Barleygate's store (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './rooms';

export const AREA = defineArea(
  storeRoom({
    town: 'barleygate',
    name: 'Barleygate',
    ground: [
      'WWWWWWWWW',
      'WSSSfrrrW',
      'WfffffffW',
      'WkkkfkkkW',
      'WfffffffW',
      'WSffffffW',
      'WSffffxxW',
      'WWWWDWWWW',
    ],
    clerk: { x: 4, y: 3, facing: 'down' },
    shopper: { x: 6, y: 5, facing: 'left' },
    notice: { x: 1, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 7,
        y: 5,
        text: 'Barley flour, by the sack. Not for sale today: the bakery bought it all.',
      },
    ],
  }),
);
