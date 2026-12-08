/**
 * Grainhold's mending house (track TOWNLIFE-iron-capital): a wide, low farm room the co-op pays
 * for. Plank floor, a stove and a water trough at the back, flowers in the window boxes, and a
 * bench by the mat. The co-op rota is pinned behind the desk.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'grainhold',
    name: 'Grainhold',
    rows: [
      'HHHHHHHHHHHHHH',
      'HPPpppQppppbpH',
      'HppppppppppppH',
      'HKKKKKKKpKKKpH',
      'HppppppppppppH',
      'HppppmmmmppSpH',
      'HppppmmmmppppH',
      'HHHHHHDHHHHHHH',
    ],
    healer: { x: 8, y: 3 },
    folk: [
      { x: 2, y: 5, facing: 'right' },
      { x: 11, y: 4, facing: 'left' },
    ],
    coach: { x: 11, y: 6, facing: 'left' },
    signs: [
      { id: 'notice', x: 1, y: 4, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'co-op-rota',
        x: 12,
        y: 1,
        text: 'The co-op rota: who brings milk, who brings wood, who sits up with the sick.',
      },
    ],
  }),
);
