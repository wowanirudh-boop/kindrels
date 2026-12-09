/**
 * Foundry Ward's store (track TOWNLIFE-iron-capital): a narrow brick shop by the south-west
 * tenements. The counter runs across the middle, the shelves line the side walls, and a stack
 * of depot crates waits by the back. The Ministry's price list is nailed up by the door.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'foundry-ward',
    name: 'Foundry Ward',
    rows: [
      'BBBBBBBBBBB',
      'BBBBBBBBBBB',
      'BSSvSSSvSSB',
      'BvvvvvvvvvB',
      'BkkkkvkkkvB',
      'BvvvvvvvvvB',
      'BSvvvvvvvSB',
      'BSvvxxvvvSB',
      'BvvvvvvvvvB',
      'BBBBBDBBBBB',
    ],
    clerk: { x: 5, y: 4 },
    shopper: { x: 8, y: 5, facing: 'left' },
    regular: { x: 2, y: 7, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'price-list',
        x: 6,
        y: 8,
        text: 'A Ministry price list, stamped twice. One shelf is chalked: “Held for the depots.”',
      },
    ],
  }),
);
