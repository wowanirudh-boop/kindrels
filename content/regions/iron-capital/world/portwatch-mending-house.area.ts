/**
 * Portwatch's mending house (track TOWNLIFE-iron-capital): a wide harbour room with a wet tile
 * floor. The healer's desk runs across the middle with a gap by the bell; behind it a rinsing
 * basin, mended nets on the walls and the old ship's bell from a wreck. Crates of salt and
 * bandages wait by the east wall, and the day's tide table hangs by the nets.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'portwatch',
    name: 'Portwatch',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WNNttQQtttGtW',
      'WtttttttttttW',
      'WKKKKtKKKttNW',
      'WtttttttttttW',
      'WtmmmmmtttttW',
      'WtmmmmmttxxtW',
      'WtttttttttttW',
      'WWWWWWDWWWWWW',
    ],
    healer: { x: 5, y: 4 },
    folk: [
      { x: 1, y: 7, facing: 'right' },
      { x: 10, y: 6, facing: 'left' },
    ],
    coach: { x: 10, y: 8, facing: 'up' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'ships-bell',
        x: 9,
        y: 2,
        text: 'A ship’s bell, green with salt. Scratched under the rim: “Rung for every boat that came home.”',
      },
      { id: 'tide-table', x: 1, y: 3, text: 'Tide table, chalked fresh: “High water at dusk. Low at dawn.”' },
    ],
    legend: {
      t: { tile: 'wet-tile', color: 0x9ab8c4 },
      N: { tile: 'fence', flags: ['SOLID'], color: 0xa08a5a },
      G: { tile: 'pillar', flags: ['SOLID'], color: 0xc0a040 },
    },
  }),
);
