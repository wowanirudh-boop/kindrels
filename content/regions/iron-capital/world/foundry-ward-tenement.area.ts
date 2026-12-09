/**
 * A Foundry Ward tenement (track TOWNLIFE-iron-capital): Hela's family's two rooms off the north-
 * west alley. A stove, a table, a curtained bed corner and, on a nail by the door, the draw tag
 * of Bolt, the family's Kindrel, who was sent to the depots.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'foundry-ward-tenement',
    name: 'Foundry Ward tenement',
    rows: [
      'HHHHHHHHHHHH',
      'HHHHHHHHHHHH',
      'HbppKKppFppH',
      'HpppppppFmmH',
      'HppSSppppmmH',
      'HppSSpppFppH',
      'HppppppppppH',
      'HHHHDHHHHHHH',
    ],
    back: { areaId: 'foundry-ward', warpId: 'tenement-door' },
    people: [
      { id: 'tenement-grandmother', x: 2, y: 4, facing: 'right' },
      { id: 'tenement-jana', x: 10, y: 5, facing: 'left' },
    ],
    signs: [
      {
        id: 'bolt-tag',
        x: 3,
        y: 6,
        text: 'A tin tag on a nail by the door. “The draw. Kindrel: Bolt. Sent to Depot Row.”',
      },
      {
        id: 'shift-roster',
        x: 5,
        y: 3,
        text: 'On the table: two shift slips from the Great Foundry and a letter, unopened.',
      },
    ],
  }),
);
