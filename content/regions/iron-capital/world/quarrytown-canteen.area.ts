/**
 * Quarrytown's miners' canteen (track TOWNLIFE-iron-capital): a long adobe hall on the east
 * horn. Two rows of long tables, the stove and serving counter along the back wall, and the
 * Ministry's stone order pinned where every shift can read it while they eat.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'quarrytown-canteen',
    name: 'Miners’ canteen',
    rows: [
      'AAAAAAAAAAAAAAAA',
      'AAAAAAAAAAAAAAAA',
      'AbbvkkkvvvvvvvxA',
      'AvvvvvvvvvvvvvvA',
      'AvKKKKKKvvKKKKvA',
      'AvvvvvvvvvvvvvvA',
      'AvKKKKKKvvKKKKvA',
      'AvvvvvvvvvvvvvvA',
      'AAAAAAAADAAAAAAA',
    ],
    back: { areaId: 'quarrytown', warpId: 'canteen-door' },
    people: [
      { id: 'canteen-cook', x: 3, y: 2, facing: 'down' },
      { id: 'canteen-miner', x: 12, y: 5, facing: 'up' },
    ],
    signs: [
      {
        id: 'stone-order',
        x: 10,
        y: 1,
        text: 'Ministry order, stamped twice: forty wagons of dressed stone a week, for the Citadel walls.',
      },
      { id: 'slate', x: 14, y: 2, text: 'Chalked on a slate: “Bean stew. Bread when the train comes.”' },
    ],
    legend: { A: { tile: 'adobe-house', flags: ['SOLID'], color: 0xc89a6a } },
  }),
);
