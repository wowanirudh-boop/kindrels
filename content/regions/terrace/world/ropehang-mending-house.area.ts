/** Ropehang's mending house (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { careRoom } from './rooms';

export const AREA = defineArea(
  careRoom({
    town: 'ropehang',
    name: 'Ropehang',
    ground: [
      'WWWWWWWWW',
      'WhhgggbxW',
      'WgggggggW',
      'WdddgddSW',
      'WgggggggW',
      'WmmgggmmW',
      'WgggggggW',
      'WmmgggmmW',
      'WgggggggW',
      'WWWDWWWWW',
    ],
    healer: { x: 4, y: 3, facing: 'down' },
    visitor: { x: 1, y: 6, facing: 'right' },
    resident: { x: 6, y: 4, facing: 'left' },
    coach: { x: 6, y: 8, facing: 'left' },
    notice: { x: 1, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 7,
        y: 6,
        text: 'A rope tied to the beam: in a gale, hold on and wait.',
      },
    ],
  }),
);
