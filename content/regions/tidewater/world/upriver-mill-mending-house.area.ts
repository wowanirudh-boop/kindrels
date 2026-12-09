/**
 * Upriver Mill's mending house: a farmhouse kitchen with a stove, a baker, and a rag rug for
 * tired Kindrels.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { careHouse } from './interiors';

export const AREA = defineArea(
  careHouse({
    town: 'upriver-mill',
    name: 'Upriver Mill',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WewwwwQQwwwwPPW',
      'WwwwwwwwwwwwwwW',
      'WKKKKKKwKKKwwwW',
      'WwwwwwwwwwwwwwW',
      'WwwwwwwwwwmmmwW',
      'WxxwwwwwwwmmmwW',
      'WWWWWWWDWWWWWWW',
    ],
    healer: { x: 7, y: 4 },
    folk: [
      { x: 3, y: 6, facing: 'right' },
      { x: 13, y: 3, facing: 'left' },
    ],
    coach: { x: 10, y: 5, facing: 'down' },
    notice: { x: 1, y: 3, text: 'Rest is free. Bread is not, but ask nicely.' },
    colors: { W: 0xd8c8a8 },
    extra: [{ kind: 'npc', id: 'bread-baker', x: 2, y: 3, facing: 'down' }],
  }),
);
