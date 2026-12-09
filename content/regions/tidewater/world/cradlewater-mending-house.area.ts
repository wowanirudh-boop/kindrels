/**
 * Cradlewater's mending house: plank floors, the healing spring behind the desk, and a nursery corner
 * where hatchlings from the shallows sleep in reed baskets. The healer, door and coach keep the
 * tiles the gate-village tests walk to.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { careHouse } from './interiors';

export const AREA = defineArea(
  careHouse({
    town: 'cradlewater',
    name: 'Cradlewater',
    ground: [
      'WWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WPwwQQQwwPWhwhwW',
      'WwwwwwwwwwWwwwwW',
      'WKKKKKwKKKWwwwwW',
      'WwwwwwwwwwwwwwwW',
      'WwwmmmmmmwwwwwwW',
      'WwwmmmmmmwwwwwwW',
      'WwwwwwwwwwwwwwPW',
      'WWWWWWDWWWWWWWWW',
    ],
    healer: { x: 6, y: 4 },
    folk: [
      { x: 2, y: 7, facing: 'right' },
      { x: 13, y: 5, facing: 'left' },
    ],
    coach: { x: 10, y: 7, facing: 'left' },
    notice: { x: 1, y: 5 },
    extra: [{ kind: 'npc', id: 'hatchling-sitter', x: 12, y: 3, facing: 'down' }],
  }),
);
