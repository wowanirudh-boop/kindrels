/**
 * Canal Ward's store (track TOWNLIFE-iron-capital): a deep plank shop on the south-west
 * island. The counter stands well back with shelves behind, coils of rope and lamp oil fill
 * the side shelves, and the door is off to the right on the quay side. Tide tables sell by the
 * door.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'canal-ward',
    name: 'Canal Ward',
    rows: [
      'HHHHHHHHHHHH',
      'HHHHHHHHHHHH',
      'HSSSpppppSSH',
      'HppppppppppH',
      'HppkkkpkkppH',
      'HppppppppppH',
      'HSpppqqpppSH',
      'HSpppqqpppSH',
      'HppppppppppH',
      'HHHHHHHHDHHH',
    ],
    clerk: { x: 6, y: 4 },
    shopper: { x: 9, y: 5, facing: 'left' },
    regular: { x: 2, y: 7, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'tide-tables',
        x: 10,
        y: 8,
        text: 'Tide tables, a coin each. Somebody has inked the draw nights in.',
      },
    ],
  }),
);
