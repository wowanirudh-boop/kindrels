/** Saltstair's mending house (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { careRoom } from './rooms';

export const AREA = defineArea(
  careRoom({
    town: 'saltstair',
    name: 'Saltstair',
    ground: [
      'WWWWWWWWWWWWW',
      'WPfQQfffSSSfW',
      'WfffffffffffW',
      'WdddddfddddfW',
      'WfffffffffffW',
      'WffffffffxxfW',
      'WmmmfffmmmffW',
      'WWWWWWWDWWWWW',
    ],
    healer: { x: 6, y: 3, facing: 'down' },
    visitor: { x: 11, y: 4, facing: 'left' },
    resident: { x: 2, y: 5, facing: 'right' },
    coach: { x: 5, y: 5, facing: 'right' },
    notice: { x: 11, y: 2 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 1,
        y: 4,
        text: 'A chalk line on the wall, and a date: the lake reached this high once.',
      },
    ],
  }),
);
