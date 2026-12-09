/** Lattice's store (track TOWNLIFE-sky-shelf): its own plan, a shopper, a regular and a local detail. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'lattice',
    name: 'Lattice',
    tint: { floor: 0xc8ccd4, wall: 0x6a6070, mat: 0x4a6a9a },
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WnSSSfffffSSSnW',
      'WfffffffffffffW',
      'WkkkkkkfkkkkkkW',
      'WfffffffffffffW',
      'WeefffffffffSSW',
      'WfffffffffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    clerk: { x: 7, y: 4 },
    shopper: { x: 4, y: 7, facing: 'up' },
    regular: { x: 11, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'works-order',
      x: 13,
      y: 7,
      text: 'Order slip, Lattice Works: “All salve. All tonic. No questions.”',
    },
  }),
);
