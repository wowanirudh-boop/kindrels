/**
 * The Lock Nine lock house (track TOWNLIFE-iron-capital): the keeper's room on the centre
 * island, beside the lock. The gate levers stand along the back wall, the gauge well opens in
 * the floor, and the tide board hangs by the clerk's desk. Since the inspector took the quay, a
 * Ministry seal is wired over the lower gate lever.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'canal-ward-lock-house',
    name: 'Lock Nine lock house',
    rows: [
      'HHHHHHHHHHHH',
      'HHHHHHHHHHHH',
      'HMpMpMpppKKH',
      'HppppppppppH',
      'HppppppppSpH',
      'HwwwppppppSH',
      'HwwwpppppppH',
      'HHHHHDHHHHHH',
    ],
    back: { areaId: 'canal-ward', warpId: 'lock-house-door' },
    people: [{ id: 'lockhouse-clerk', x: 8, y: 3, facing: 'down' }],
    signs: [
      {
        id: 'tide-board',
        x: 10,
        y: 3,
        text: 'Tide board. High water at the sixth and the eighteenth bell. Boats through this week: two.',
      },
      {
        id: 'lever-seal',
        x: 2,
        y: 3,
        text: 'Upper gate, lower gate, sluice. A Ministry seal is wired over the lower gate lever.',
      },
    ],
    legend: { M: { tile: 'machinery', flags: ['SOLID'], color: 0x6a6a72 } },
  }),
);
