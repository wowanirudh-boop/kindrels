/** Barleygate's mending house (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { careRoom } from './rooms';

export const AREA = defineArea(
  careRoom({
    town: 'barleygate',
    name: 'Barleygate',
    ground: [
      'WWWWWWWWWWW',
      'WQQffPfbffW',
      'WfffffffffW',
      'WdddfdddSSW',
      'WfffffffffW',
      'WffmmmmfffW',
      'WffmmmmffxW',
      'WfffffffffW',
      'WfffffffffW',
      'WWWWWWWWDWW',
    ],
    healer: { x: 4, y: 3, facing: 'down' },
    visitor: { x: 2, y: 6, facing: 'right' },
    resident: { x: 8, y: 5, facing: 'left' },
    coach: { x: 8, y: 7, facing: 'left' },
    notice: { x: 1, y: 7 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 9,
        y: 8,
        text: 'A wall map of the Highlands, drawn by the gatewarden. Stepvale is circled twice.',
      },
    ],
  }),
);
