/**
 * Saltreach's mending house: thick cool adobe, a well-fed basin, palms in pots, and a fan keeper
 * who keeps the air moving.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { careHouse } from './interiors';

export const AREA = defineArea(
  careHouse({
    town: 'saltreach',
    name: 'Saltreach',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WyaaaQQQaaayW',
      'WaaaaaaaaaaaW',
      'WaaaaaaaaaaaW',
      'WKKKKaKKKKKKW',
      'WaaaaaaaaaaaW',
      'WaammmmmaaaaW',
      'WaaaaaaaaaapW',
      'WpaaaaaaaaaaW',
      'WWWWWDWWWWWWW',
    ],
    healer: { x: 5, y: 5 },
    folk: [
      { x: 2, y: 8, facing: 'up' },
      { x: 10, y: 6, facing: 'left' },
    ],
    coach: { x: 9, y: 8, facing: 'left' },
    notice: { x: 1, y: 6, text: 'Rest is free. Drink some water. Then drink some more.' },
    colors: { W: 0xe8d0a8, m: 0x9a6a3a },
    extra: [{ kind: 'npc', id: 'fan-keeper', x: 11, y: 9, facing: 'left' }],
  }),
);
