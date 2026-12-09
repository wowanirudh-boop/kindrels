/** Ropehang's store (track TOWNLIFE-terrace): a room of its own, `./rooms.ts`. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './rooms';

export const AREA = defineArea(
  storeRoom({
    town: 'ropehang',
    name: 'Ropehang',
    ground: [
      'WWWWWWWWWWW',
      'WxxgSSSgxxW',
      'WgggggggggW',
      'WkkkkgkkkkW',
      'WgggggggggW',
      'WSgggggggSW',
      'WWWWWDWWWWW',
    ],
    clerk: { x: 5, y: 3, facing: 'down' },
    shopper: { x: 8, y: 4, facing: 'left' },
    notice: { x: 1, y: 4 },
    extra: [
      {
        kind: 'sign',
        id: 'room-detail',
        x: 1,
        y: 2,
        text: 'A sign: no running on the ropes, no haggling on the bridge.',
      },
    ],
  }),
);
