/**
 * Stiltmoor's mending house: a long room on stilts, a whale-bone arch at each end, a healing pool,
 * and net racks along the north wall where an old net mender works.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { careHouse } from './interiors';

export const AREA = defineArea(
  careHouse({
    town: 'stiltmoor',
    name: 'Stiltmoor',
    ground: [
      'WWWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWWW',
      'WbwwwoooowwwwnnnbW',
      'WwwwwwwwwwwwwwwwwW',
      'WwwwKKKwKKKwwwwwwW',
      'WwwwwwwwwwwwwwwwwW',
      'WlwwwwwmmmwwwwwwlW',
      'WwwwwwwmmmwwwwwwwW',
      'WWWWWWWDWWWWWWWWWW',
    ],
    healer: { x: 7, y: 4 },
    folk: [
      { x: 2, y: 5, facing: 'right' },
      { x: 15, y: 7, facing: 'left' },
    ],
    coach: { x: 13, y: 5, facing: 'left' },
    notice: {
      x: 1,
      y: 3,
      text: 'Rest is free. Lose a battle and you wake up here. Mind the gaps in the floor.',
    },
    extra: [{ kind: 'npc', id: 'net-gran', x: 14, y: 3, facing: 'down' }],
  }),
);
