/** Anchorrest's store (track TOWNLIFE-sky-shelf): its own plan, a shopper, a regular and a local detail. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'anchorrest',
    name: 'Anchorrest',
    tint: { floor: 0xd8d0c4, wall: 0x8a8296, mat: 0xa05a4a },
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WSSSSfffSSSSW',
      'WfffffffffffW',
      'WkkkkkfkkkkkW',
      'WfffffffffffW',
      'WSSfSSfSSfSSW',
      'WfffffffffffW',
      'WWWWWWDWWWWWW',
    ],
    clerk: { x: 6, y: 4 },
    shopper: { x: 3, y: 7, facing: 'up' },
    regular: { x: 9, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'crate-tally',
      x: 11,
      y: 7,
      text: 'Wardens’ tally: salve, forty crates this season. Up from twelve.',
    },
  }),
);
