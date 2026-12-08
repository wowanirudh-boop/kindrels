/** Lattice's mending house (track TOWNLIFE-sky-shelf): a cold stone room kept warm by braziers and a humming heater. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom({
    town: 'lattice',
    name: 'Lattice',
    tint: { floor: 0xc8ccd4, wall: 0x6a6070, mat: 0x4a6a9a },
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WnffbfQfbffnW',
      'WfffffffffffW',
      'WkkkkkfkkkkkW',
      'WfffffffffffW',
      'WbffmmmmmffbW',
      'WfffffffffffW',
      'WfffffffffffW',
      'WWWWWWDWWWWWW',
    ],
    healer: { x: 6, y: 4 },
    visitor: { x: 2, y: 7, facing: 'right' },
    resident: { x: 10, y: 5, facing: 'left' },
    coach: { x: 10, y: 7, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'shift-sign',
      x: 11,
      y: 8,
      text: 'Haulers rest free after a shift. Leave your boots by the brazier.',
    },
  }),
);
