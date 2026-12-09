/** Driftmere's mending house (track TOWNLIFE-sky-shelf): an orchard house: planters at every wall, a deep room. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom({
    town: 'driftmere',
    name: 'Driftmere',
    tint: { floor: 0xe4d8b8, wall: 0x8aa06a, mat: 0xc8783a },
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WPPfffQfffPPW',
      'WfffffffffffW',
      'WPkkkkfkkkkPW',
      'WfffffffffffW',
      'WffmmmmmmmffW',
      'WfffffffffffW',
      'WPffffffffffW',
      'WPPffffffffPW',
      'WWWWWWDWWWWWW',
    ],
    healer: { x: 6, y: 4 },
    visitor: { x: 2, y: 7, facing: 'right' },
    resident: { x: 10, y: 5, facing: 'left' },
    coach: { x: 10, y: 8, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'apple-basket',
      x: 1,
      y: 6,
      text: 'A basket of windfalls. “Take one for the road.” It is empty.',
    },
  }),
);
