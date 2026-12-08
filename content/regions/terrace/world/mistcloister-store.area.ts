/** Mistcloister's store (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './rooms';

export const AREA = defineArea(
  storeRoom({
    town: 'mistcloister',
    name: 'Mistcloister',
    ground: [
      'WWWWWWWW',
      'WSnSSnSW',
      'WooooooW',
      'WkkkokkW',
      'WooooooW',
      'WIooooIW',
      'WooooooW',
      'WIooooIW',
      'WooooooW',
      'WWWDWWWW',
    ],
    clerk: { x: 4, y: 3, facing: 'down' },
    shopper: { x: 2, y: 6, facing: 'right' },
    notice: { x: 6, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 5,
        y: 6,
        text: 'A tray of carved Elder figures. Each one has its eyes closed.',
      },
    ],
  }),
);
