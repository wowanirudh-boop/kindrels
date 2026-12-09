/** Halo Spire's mending house (track TOWNLIFE-sky-shelf): a grand hall: pillars, Astra crystals and a wide spring behind the desk. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom({
    town: 'halo-spire',
    name: 'Halo Spire',
    tint: { floor: 0xe8e8f4, wall: 0xb0a8d0, mat: 0x7a5ab0 },
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WcIffQQQQQffIcW',
      'WfffffffffffffW',
      'WkkkkkkfkkkkkkW',
      'WfffffffffffffW',
      'WfIfffffffffIfW',
      'WfffmmmmmmmfffW',
      'WfIfffffffffIfW',
      'WfffffffffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    healer: { x: 7, y: 4 },
    visitor: { x: 3, y: 8, facing: 'right' },
    resident: { x: 11, y: 5, facing: 'left' },
    coach: { x: 11, y: 9, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'bracket-board',
      x: 13,
      y: 9,
      text: 'Bracket board: rest between rounds. The healers keep the hours.',
    },
  }),
);
