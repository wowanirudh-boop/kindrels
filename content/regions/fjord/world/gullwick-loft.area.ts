/** Gull loft (track TOWNLIFE-fjord): the gull post: a tall loft of perches where message-carrying Kindrels roost between flights. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'gullwick-loft',
    town: 'gullwick',
    townWarp: 'loft-door',
    name: 'Gull loft',
    ground: ['WWWWWWWWW', 'WWWWWWWWW', 'WFpFpFpFW', 'WpppppppW', 'WSppppppW', 'WSppppppW', 'WWWWDWWWW'],
    objects: [
      { kind: 'npc', id: 'gull-keeper-torhild', x: 5, y: 3, facing: 'down' },
      {
        kind: 'sign',
        id: 'notice',
        x: 7,
        y: 4,
        text: 'Gull post: letters by wing. No letter heavier than a herring.',
      },
    ],
  }),
);
