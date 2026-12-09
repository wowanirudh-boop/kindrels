/**
 * Cinder Gate's store (track TOWNLIFE-iron-capital): a wide, low general store for people off
 * the lift. The counter runs along the west, shelves of travel goods fill the east, and the
 * day's lift times are chalked by the door.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'cinder-gate',
    name: 'Cinder Gate',
    rows: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WSSSppppppSSSSW',
      'WpppppppppppppW',
      'WkkkkpkkkppSSpW',
      'WpppppppppppppW',
      'WppppmmmpppSSpW',
      'WpppppppppppppW',
      'WWWWWWWDWWWWWWW',
    ],
    clerk: { x: 5, y: 4 },
    shopper: { x: 12, y: 5, facing: 'left' },
    regular: { x: 2, y: 6, facing: 'right' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'lift-times',
        x: 8,
        y: 7,
        text: 'Chalked by the door: “Lift up on the hour. Lift down when Oda wakes.”',
      },
    ],
  }),
);
