/** The harbour office: the captain’s desk, ferry timetables, a level board. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'saltstair-harbour-office',
    name: 'Saltstair harbour office',
    back: { area: 'saltstair', warp: 'office-door' },
    ground: ['WWWWWWWWW', 'WSSgggSSW', 'WgggggggW', 'WgdddddgW', 'WgggggggW', 'WxgggggxW', 'WWWWDWWWW'],
    objects: [
      person('ferry-captain', 4, 2, 'down'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 7,
        y: 2,
        text: 'A tide board with no tides on it: only the lake level, going up.',
      },
    ],
  }),
);
