/** Mistcloister's mending house (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { careRoom } from './rooms';

export const AREA = defineArea(
  careRoom({
    town: 'mistcloister',
    name: 'Mistcloister',
    ground: [
      'WWWWWWWWWWW',
      'WnoooQooonW',
      'WoooooooooW',
      'WcddoooddcW',
      'WoooooooooW',
      'WMoMoooMoMW',
      'WoooooooooW',
      'WMoMoooMoMW',
      'WoooooooooW',
      'WnooooooonW',
      'WWWWWDWWWWW',
    ],
    healer: { x: 5, y: 3, facing: 'down' },
    visitor: { x: 2, y: 6, facing: 'right' },
    resident: { x: 8, y: 8, facing: 'left' },
    coach: { x: 8, y: 4, facing: 'left' },
    notice: { x: 1, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 8,
        y: 2,
        text: 'Painted on the wall: rest is a step of the way, not a stop.',
      },
    ],
  }),
);
