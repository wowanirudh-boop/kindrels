/** The rope works: the rope walk down the middle, coils and hemp bales along the walls. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'ropehang-rope-works',
    name: 'Ropehang rope works',
    back: { area: 'ropehang', warp: 'ropeworks-door' },
    ground: [
      'WWWWWWWWWWWW',
      'WxxSgggSSxxW',
      'WggggggggggW',
      'WmmmmmmmmmgW',
      'WggggggggggW',
      'WxgggggggxxW',
      'WWWWDWWWWWWW',
    ],
    objects: [
      person('rope-spinner', 10, 3, 'left'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 1,
        y: 4,
        text: 'A coil marked BRIDGE, MAIN. Every strand is checked off twice.',
      },
    ],
  }),
);
