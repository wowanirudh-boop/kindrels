/**
 * Grainhold's store (track TOWNLIFE-iron-capital): the co-op's general store, half shop and
 * half granary. Grain sacks in the corners, two benches of goods, the counter split in two, and
 * a seed board by the door.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'grainhold',
    name: 'Grainhold',
    rows: [
      'HHHHHHHHHHH',
      'HjjpSSSpjjH',
      'HpppppppppH',
      'HpkkkpkkkpH',
      'HpppppppppH',
      'HSSpppppSSH',
      'HpppppppppH',
      'HjjpppppppH',
      'HpppppppppH',
      'HHHHHDHHHHH',
    ],
    clerk: { x: 5, y: 3 },
    shopper: { x: 8, y: 6, facing: 'left' },
    regular: { x: 2, y: 4, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 6, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'seed-board',
        x: 8,
        y: 8,
        text: 'Seed by the scoop. Barley, rye, turnip. Ask for the good barley.',
      },
    ],
  }),
);
