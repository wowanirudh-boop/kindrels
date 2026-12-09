/**
 * Timberfall's sawmill (track TOWNLIFE-iron-capital): the big plank-floored mill on the west bank.
 * The wheel shaft comes through the east wall from the race, saw benches run down the middle, logs
 * are stacked along the walls, and a ladder climbs to the loft. A note on the ladder asks you to
 * knock first: in draw week the sawyer's partner Kindrel sleeps up there.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'timberfall-sawmill',
    name: 'Sawmill',
    rows: [
      'HHHHHHHHHHHHHHHH',
      'HHHHHHHHHHHHHHHH',
      'HFFFppMMMMppupYH',
      'HFFFppppppppppMH',
      'HpppppMMMMppppMH',
      'HFFppppppppppFFH',
      'HFFppMMppppppFFH',
      'HppppppppppppppH',
      'HHHHDHHHHHHHHHHH',
    ],
    back: { areaId: 'timberfall', warpId: 'sawmill-door' },
    people: [{ id: 'mill-hand', x: 9, y: 5, facing: 'down' }],
    signs: [
      { id: 'loft-note', x: 12, y: 1, text: 'A note nailed to the ladder: “Loft. Knock first.”' },
      {
        id: 'tally-board',
        x: 1,
        y: 4,
        text: 'Tally board. Planks to the Ministry yard: chalked in rows. Planks for the town: one short row.',
      },
      {
        id: 'wheel-shaft',
        x: 14,
        y: 4,
        text: 'The wheel shaft turns through the wall. The race drives every saw.',
      },
    ],
    legend: { H: { tile: 'house-wall', flags: ['SOLID'], color: 0x9a6a40 } },
  }),
);
