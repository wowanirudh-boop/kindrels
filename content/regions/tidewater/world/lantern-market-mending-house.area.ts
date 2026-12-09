/**
 * Lantern Market's mending house: a barge cabin, tide-tile floor, curtains and lanterns, and a
 * lamp tender who keeps the market's lights.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { careHouse } from './interiors';

export const AREA = defineArea(
  careHouse({
    town: 'lantern-market',
    name: 'Lantern Market',
    ground: [
      'WWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWW',
      'WlctttQQtttclW',
      'WttttttttttttW',
      'WttKKKtKKKKttW',
      'WttttttttttttW',
      'WtmmmmtttttttW',
      'WtmmmmttttttlW',
      'WWWWWWDWWWWWWW',
    ],
    healer: { x: 6, y: 4 },
    folk: [
      { x: 1, y: 5, facing: 'right' },
      { x: 9, y: 7, facing: 'up' },
    ],
    coach: { x: 11, y: 5, facing: 'left' },
    notice: { x: 12, y: 3, text: 'Rest is free. The cabin is tied fast; it will not drift while you sleep.' },
    colors: { W: 0x8a6a48, m: 0x3a74c0 },
    extra: [{ kind: 'npc', id: 'lamp-tender', x: 3, y: 3, facing: 'down' }],
  }),
);
