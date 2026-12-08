/**
 * The Canal Ward boat shed (track TOWNLIFE-iron-capital): a boatwright's shed on the south-west
 * island, its slip open to the canal water. Skiffs are built and patched here; the reed skiff in
 * the dockmaster's crate came off this slip. Three hulls on the wall carry a Ministry stamp.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'canal-ward-boat-shed',
    name: 'Canal Ward boat shed',
    rows: [
      'HHHHHHHHHHHHHH',
      'HHHHHHHHHHHHHH',
      'HppFwwwwwwFppH',
      'HppFwwwwwwFKpH',
      'HpppqqqqqqpppH',
      'HxxpppppppppMH',
      'HppppppppppppH',
      'HHHHHHDHHHHHHH',
    ],
    back: { areaId: 'canal-ward', warpId: 'boat-shed-door' },
    people: [
      { id: 'boatwright', x: 7, y: 4, facing: 'up' },
      { id: 'shed-apprentice', x: 2, y: 6, facing: 'right' },
    ],
    signs: [
      {
        id: 'skiff-plans',
        x: 12,
        y: 4,
        text: 'Plans for a reed skiff, pinned to the bench. “Light enough to carry. Tough enough for the basin.”',
      },
      {
        id: 'hull-numbers',
        x: 9,
        y: 6,
        text: 'Hull numbers chalked on the wall. Three are stamped: “Taken for the Iron Fleet.”',
      },
    ],
  }),
);
