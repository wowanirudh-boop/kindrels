/**
 * Timberfall's store (track TOWNLIFE-iron-capital): a log shop with the counter along the east
 * side, offcut bins and rope by the west wall, and a notice about axes for hire nailed by the
 * door.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'timberfall',
    name: 'Timberfall',
    rows: [
      'HHHHHHHHHHHH',
      'HHHHHHHHHHHH',
      'HFFppppppSSH',
      'HppppppppppH',
      'HppppkkpkkkH',
      'HppppppppppH',
      'HSSpppppppFH',
      'HppppppppppH',
      'HHHDHHHHHHHH',
    ],
    clerk: { x: 7, y: 4 },
    shopper: { x: 2, y: 5, facing: 'right' },
    regular: { x: 6, y: 7, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 3, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'axe-notice',
        x: 10,
        y: 2,
        text: 'Nailed up: “Ministry yard hiring axes. Pay by the cord.” Someone has written “no” under it.',
      },
    ],
    legend: { H: { tile: 'house-wall', flags: ['SOLID'], color: 0x7a5034 } },
  }),
);
