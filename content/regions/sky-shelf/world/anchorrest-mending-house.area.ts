/** Anchorrest's mending house (track TOWNLIFE-sky-shelf): the Wardens’ infirmary: cots along both walls, two pillars, a long counter. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom({
    town: 'anchorrest',
    name: 'Anchorrest',
    tint: { floor: 0xd8d0c4, wall: 0x8a8296, mat: 0xa05a4a },
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WIffffQQQffffIW',
      'WfffffffffffffW',
      'WkkkkkkfkkkkkkW',
      'WfffffffffffffW',
      'WmmfffffffffmmW',
      'WfffffIfIfffffW',
      'WmmfffffffffmmW',
      'WWWWWWWDWWWWWWW',
    ],
    healer: { x: 7, y: 4 },
    visitor: { x: 3, y: 7, facing: 'left' },
    resident: { x: 12, y: 5, facing: 'left' },
    coach: { x: 11, y: 7, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'duty-board',
      x: 13,
      y: 3,
      text: 'Duty board: “Lift watch, steps, sink posts. Rest is an order.”',
    },
  }),
);
