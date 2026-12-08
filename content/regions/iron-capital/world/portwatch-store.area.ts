/**
 * Portwatch's store (track TOWNLIFE-iron-capital): a ship chandler's shop on planks. Shelves and
 * hanging nets on the back wall, a short counter in the middle, coils of rope in crates by the
 * walls, and a price board for rope and tar by the fathom.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'portwatch',
    name: 'Portwatch',
    rows: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WSSNNppSSSSW',
      'WppppppppppW',
      'WppkkkpkkSSW',
      'WppppppppppW',
      'WxxppmmppxxW',
      'WppppppppppW',
      'WWWWDWWWWWWW',
    ],
    clerk: { x: 6, y: 4 },
    shopper: { x: 10, y: 7, facing: 'left' },
    regular: { x: 2, y: 5, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 7, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'rope-board',
        x: 8,
        y: 3,
        text: 'Price board: “Rope by the fathom. Tar by the pot. Fleet orders paid in Ministry chits.”',
      },
    ],
    legend: {
      N: { tile: 'fence', flags: ['SOLID'], color: 0xa08a5a },
      x: { tile: 'stone-block', flags: ['SOLID'], color: 0x7a6a50 },
    },
  }),
);
