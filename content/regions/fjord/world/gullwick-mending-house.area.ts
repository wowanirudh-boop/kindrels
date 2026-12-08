/** Gullwick mending house (track TOWNLIFE-fjord): a low fisher’s cottage: the hearth, the spring basin and a rack of nets, all in one warm room. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'gullwick-mending-house',
    town: 'gullwick',
    townWarp: 'mending-door',
    name: 'Gullwick mending house',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'W!ppQQpppFW',
      'WppppppppFW',
      'WkkkkpkkkkW',
      'WpppppppppW',
      'WpmmmmmmppW',
      'WpppppppppW',
      'WWWWWDWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'healer', x: 5, y: 4, facing: 'down' },
      { kind: 'npc', id: 'visitor', x: 1, y: 5, facing: 'right' },
      { kind: 'npc', id: 'coach', x: 8, y: 6, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 2,
        y: 7,
        text: 'Rest is free. The gull post keeps a perch here for tired fliers.',
      },
      { kind: 'npc', id: 'resident', x: 8, y: 7, facing: 'left' },
    ],
  }),
);
