/**
 * Grainhold mill (track TOWNLIFE-iron-capital): the mill race along the west wall, the wheel
 * turning in it, the millstone gearing beside it, and grain sacks stacked in the corners. The
 * miller's boy counts the sacks; the chalk on the beam says where most of them go.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'grainhold-mill',
    name: 'Grainhold mill',
    // biome-ignore format: one row per line keeps the room readable
    rows: [
      'HHHHHHHHHHHH',
      'HwYpMMpppjjH',
      'HwYpMMppppjH',
      'HwpppppppppH',
      'HjjpppppSppH',
      'HHHHHDHHHHHH',
    ],
    back: { areaId: 'grainhold', warpId: 'mill-door' },
    people: [{ id: 'mill-boy', x: 8, y: 2, facing: 'left' }],
    signs: [
      {
        id: 'sack-chalk',
        x: 7,
        y: 1,
        text: 'Chalk marks on the beam, one for each sack. Most rows end in “depot”.',
      },
      { id: 'millstone', x: 3, y: 1, text: 'The millstone turns with the wheel. Mind your fingers.' },
    ],
  }),
);
