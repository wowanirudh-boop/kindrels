/**
 * Lantern Market's store: the long trading cabin of the biggest barge, with a haggler at the
 * shelves. The best stock in the delta, and it floats.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'lantern-market',
    name: 'Lantern Market',
    ground: [
      'WWWWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWWWW',
      'WlSSlwwwwwwwwwlSSlW',
      'WwwwwwwwwwwwwwwwwwW',
      'WkkkkkkkwkkkkkkkkkW',
      'WwwwwwwwwwwwwwwwwwW',
      'WwwwmmmwwwwwmmmwwwW',
      'WWWWWWWWWDWWWWWWWWW',
    ],
    clerk: { x: 8, y: 4 },
    shopper: { x: 13, y: 5, facing: 'up' },
    notice: { x: 1, y: 5 },
    colors: { W: 0x8a6a48 },
    extra: [{ kind: 'npc', id: 'lantern-haggler', x: 4, y: 5, facing: 'right' }],
  }),
);
