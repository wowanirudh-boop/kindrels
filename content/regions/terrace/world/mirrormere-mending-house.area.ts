/** Mirrormere's mending house (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { careRoom } from './rooms';

export const AREA = defineArea(
  careRoom({
    town: 'mirrormere',
    name: 'Mirrormere',
    ground: [
      'WWWWWWWWWWWW',
      'WbffQQffffbW',
      'WffffffffffW',
      'WdddddfddddW',
      'WffffffffffW',
      'WfmmmffmmmfW',
      'WfmmmffmmmfW',
      'WffffffffffW',
      'WbffffffffbW',
      'WWWWWWDWWWWW',
    ],
    healer: { x: 6, y: 3, facing: 'down' },
    visitor: { x: 1, y: 4, facing: 'right' },
    resident: { x: 10, y: 7, facing: 'left' },
    coach: { x: 1, y: 7, facing: 'right' },
    notice: { x: 10, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 9,
        y: 7,
        text: 'Boots off by the stove, please. Snow melts on the floor.',
      },
    ],
  }),
);
