/**
 * Saltreach's store: a small adobe shop with a ring counter and stacked salt crates.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'saltreach',
    name: 'Saltreach',
    ground: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WxxSaaaaSxxW',
      'WaaaaaaaaaaW',
      'WaaakkkkaaaW',
      'WaaakaakaaaW',
      'WaaaaaaaaaaW',
      'WxaaaaaaaaxW',
      'WWWWWDWWWWWW',
    ],
    clerk: { x: 5, y: 5 },
    shopper: { x: 8, y: 6, facing: 'left' },
    notice: { x: 1, y: 4, text: 'Salves keep. Orbs keep. Salt keeps everything.' },
    colors: { W: 0xe8d0a8 },
  }),
);
