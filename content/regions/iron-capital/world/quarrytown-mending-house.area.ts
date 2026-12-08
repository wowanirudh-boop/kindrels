/**
 * Quarrytown's mending house (track TOWNLIFE-iron-capital): a cool, thick-walled adobe room with a
 * paved floor. The healer's desk runs across the middle with the wash basin behind, potted
 * cactus in the corner, and a row of dust masks on hooks by the bench, one hook per name.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'quarrytown',
    name: 'Quarrytown',
    rows: [
      'AAAAAAAAAAAAA',
      'AAAAAAAAAAAAA',
      'APvvvQQvvvvSA',
      'AvvvvvvvvvvvA',
      'AKKKKKvKKKKvA',
      'AvvvvvvvvvvvA',
      'AvmmmvvvSSvvA',
      'AvmmmvvvvvvvA',
      'AAAAAADAAAAAA',
    ],
    healer: { x: 6, y: 4 },
    folk: [
      { x: 1, y: 7, facing: 'right' },
      { x: 10, y: 5, facing: 'left' },
    ],
    coach: { x: 11, y: 7, facing: 'left' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'dust-masks',
        x: 8,
        y: 6,
        text: 'Dust masks on hooks, a name chalked over each. Two hooks have no name any more.',
      },
    ],
    legend: {
      A: { tile: 'adobe-house', flags: ['SOLID'], color: 0xc89a6a },
      v: { tile: 'paving', color: 0xc8b494 },
      P: { tile: 'flowerbed', flags: ['SOLID'], color: 0x7a9a50 },
    },
  }),
);
