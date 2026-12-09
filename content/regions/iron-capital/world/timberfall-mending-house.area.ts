/**
 * Timberfall's mending house (track TOWNLIFE-iron-capital): a wide, low log room with a plank
 * floor. A short desk split by the healer's gap, the stove in the corner, a potted pine by the
 * window, and a shelf of splints cut at the mill, sized for small paws and large ones.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'timberfall',
    name: 'Timberfall',
    rows: [
      'HHHHHHHHHHHHHHH',
      'HHHHHHHHHHHHHHH',
      'HbpppQppppppTpH',
      'HpppppppppppppH',
      'HpppKKKpKKKpppH',
      'HpppppppppppppH',
      'HmmmpppppppSSpH',
      'HHHHHHHDHHHHHHH',
    ],
    healer: { x: 7, y: 4 },
    folk: [
      { x: 1, y: 5, facing: 'right' },
      { x: 12, y: 5, facing: 'left' },
    ],
    coach: { x: 12, y: 3, facing: 'left' },
    signs: [
      { id: 'notice', x: 1, y: 3, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'splint-shelf',
        x: 13,
        y: 2,
        text: 'Splints cut at the mill, sized from a sparrow’s wing to a bear’s leg. All pine.',
      },
    ],
    legend: {
      H: { tile: 'house-wall', flags: ['SOLID'], color: 0x8a6040 },
      T: { tile: 'pine', flags: ['SOLID'], color: 0x3a6a3a },
    },
  }),
);
