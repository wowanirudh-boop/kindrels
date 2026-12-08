/** Stepvale's mending house (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { careRoom } from './rooms';

export const AREA = defineArea(
  careRoom({
    town: 'stepvale',
    name: 'Stepvale',
    ground: [
      'WWWWWWWWWWWWWW',
      'WSSfffffffQQPW',
      'WffffffffffffW',
      'WfddddfddddffW',
      'WffffffffffffW',
      'WmmfmmfmmffffW',
      'WffffffffffffW',
      'WWWWWDWWWWWWWW',
    ],
    healer: { x: 6, y: 3, facing: 'down' },
    visitor: { x: 1, y: 6, facing: 'right' },
    resident: { x: 11, y: 4, facing: 'left' },
    coach: { x: 12, y: 6, facing: 'left' },
    notice: { x: 12, y: 2 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 1,
        y: 2,
        text: 'A tally board: hall challengers this season, and the master’s wins. Many marks.',
      },
    ],
  }),
);
