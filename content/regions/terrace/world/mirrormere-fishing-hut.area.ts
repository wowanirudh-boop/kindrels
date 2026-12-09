/** The ice fisher’s hut: a floor of ice, a stove, nets drying. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'mirrormere-fishing-hut',
    name: 'Ice fisher’s hut',
    back: { area: 'mirrormere', warp: 'hut-door' },
    ground: ['WWWWWWWW', 'WbiixxSW', 'WiiiiiiW', 'WixiiiiW', 'WiiiiiiW', 'WWWDWWWW'],
    objects: [
      person('net-knitter', 5, 3, 'left'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 2,
        y: 2,
        text: 'A hole cut in the floor ice, covered with a lid. Fish for supper.',
      },
    ],
  }),
);
