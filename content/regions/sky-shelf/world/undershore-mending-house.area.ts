/** Undershore's mending house (track TOWNLIFE-sky-shelf): a plank-floored harbour room with a tide basin and drying nets. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom({
    town: 'undershore',
    name: 'Undershore',
    tint: { floor: 0xc8b494, wall: 0x7a8a9a, mat: 0x3a7a8a },
    ground: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WQQwwwwwwQQW',
      'WwwwwwwwwwwW',
      'WkkkkkwkkkkW',
      'WwwwwwwwwwwW',
      'WFFwmmmmwFFW',
      'WwwwwwwwwwwW',
      'WwwwwwwwwwwW',
      'WWWWWWDWWWWW',
    ],
    healer: { x: 6, y: 4 },
    visitor: { x: 2, y: 7, facing: 'right' },
    resident: { x: 9, y: 5, facing: 'left' },
    coach: { x: 9, y: 8, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'tide-mark',
      x: 10,
      y: 7,
      text: 'A tide mark on the wall, chalked by year. The marks climb.',
    },
  }),
);
