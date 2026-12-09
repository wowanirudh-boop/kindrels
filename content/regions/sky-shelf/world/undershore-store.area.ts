/** Undershore's store (track TOWNLIFE-sky-shelf): its own plan, a shopper, a regular and a local detail. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'undershore',
    name: 'Undershore',
    tint: { floor: 0xc8b494, wall: 0x7a8a9a, mat: 0x3a7a8a },
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSSwwwwwFFW',
      'WwwwwwwwwwW',
      'WkkkkwkkkkW',
      'WwwwwwwwwwW',
      'WFwwwwwwwSW',
      'WFwwwwwwwSW',
      'WwwwwwwwwwW',
      'WWWWWDWWWWW',
    ],
    clerk: { x: 5, y: 4 },
    shopper: { x: 3, y: 7, facing: 'up' },
    regular: { x: 7, y: 6, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'rope-coil',
      x: 8,
      y: 8,
      text: 'Ship’s rope, tarred. “For skiffs, not for climbing,” says the tag.',
    },
  }),
);
