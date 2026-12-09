/**
 * Cradlewater's store: a small village shop, reed baskets on the shelves.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'cradlewater',
    name: 'Cradlewater',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSShwwwhSSW',
      'WwwwwwwwwwW',
      'WkkkkwkkkkW',
      'WwwwwwwwwwW',
      'WhwwwwwwwyW',
      'WwwwwwwwwwW',
      'WWWWWDWWWWW',
    ],
    clerk: { x: 5, y: 4 },
    shopper: { x: 8, y: 5, facing: 'up' },
    notice: { x: 1, y: 5, text: 'Orbs to catch with, salves to heal. Baskets not for sale.' },
  }),
);
