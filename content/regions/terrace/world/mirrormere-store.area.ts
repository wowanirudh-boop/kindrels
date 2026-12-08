/** Mirrormere's store (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './rooms';

export const AREA = defineArea(
  storeRoom({
    town: 'mirrormere',
    name: 'Mirrormere',
    ground: [
      'WWWWWWWWWW',
      'WbSSffSSbW',
      'WffffffffW',
      'WkkkfkkkkW',
      'WffffffffW',
      'WffffffffW',
      'WSffmmffSW',
      'WWWWDWWWWW',
    ],
    clerk: { x: 4, y: 3, facing: 'down' },
    shopper: { x: 7, y: 5, facing: 'left' },
    notice: { x: 1, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 8,
        y: 4,
        text: 'A poster for the court: sixty-four trainers, one bracket.',
      },
    ],
  }),
);
