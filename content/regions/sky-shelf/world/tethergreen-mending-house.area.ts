/** Tethergreen's mending house (track TOWNLIFE-sky-shelf): a cottage room with flower boxes and a small spring. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom({
    town: 'tethergreen',
    name: 'Tethergreen',
    tint: { floor: 0xe8dcc0, wall: 0xc8b490, mat: 0x8cb070 },
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WPffQQQffPW',
      'WfffffffffW',
      'WkkkkfkkkkW',
      'WfffffffffW',
      'WffmmmmmffW',
      'WfffffffffW',
      'WWWWWDWWWWW',
    ],
    healer: { x: 5, y: 4 },
    visitor: { x: 2, y: 6, facing: 'right' },
    resident: { x: 8, y: 5, facing: 'left' },
    coach: { x: 8, y: 7, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'rope-plaque',
      x: 1,
      y: 3,
      text: 'A frayed tether rope, framed: “The first line ever cut. Never again.”',
    },
  }),
);
