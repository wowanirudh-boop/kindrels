/**
 * The Old Quarter's store (track TOWNLIFE-iron-capital): a narrow, deep shop in an old house,
 * shelves on both walls like a bookshop. The counter crosses the front third; a ticket stub
 * from the last championship is pinned over the till.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'old-quarter',
    name: 'Old Quarter',
    rows: [
      'HHHHHHHHH',
      'HSSSpSSSH',
      'HpppppppH',
      'HkkkpkkpH',
      'HpppppppH',
      'HSppppSSH',
      'HSpppppSH',
      'HppmmmppH',
      'HSpppppSH',
      'HHHHDHHHH',
    ],
    clerk: { x: 4, y: 3 },
    shopper: { x: 6, y: 6, facing: 'left' },
    regular: { x: 2, y: 8, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 4, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'ticket-stub',
        x: 7,
        y: 4,
        text: 'A ticket stub from the last championship, pinned over the till. Row G, seat nine.',
      },
    ],
  }),
);
