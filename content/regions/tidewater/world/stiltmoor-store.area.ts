/**
 * Stiltmoor's store: a chandler's shop, crates of rope and floats in the corners.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'stiltmoor',
    name: 'Stiltmoor',
    ground: [
      'WWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWW',
      'WxxSSwwwwSSxxW',
      'WwwwwwwwwwwwwW',
      'WwkkkkwkkkkwwW',
      'WwwwwwwwwwwwwW',
      'WxwwwwwwwwwwlW',
      'WWWWWWDWWWWWWW',
    ],
    clerk: { x: 6, y: 4 },
    shopper: { x: 10, y: 5, facing: 'up' },
    notice: { x: 1, y: 5, text: 'Orbs, salves and charms. Rope and floats are the boatwright’s.' },
  }),
);
