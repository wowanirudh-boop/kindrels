/** Pinecrest mending house (track TOWNLIFE-fjord): a tall log hut: two stoves, moss-lined spring, the mender’s desk under the rafters. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'pinecrest-mending-house',
    town: 'pinecrest',
    townWarp: 'mending-door',
    name: 'Pinecrest mending house',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'W!ppPQPpp!W',
      'WpppppppppW',
      'WkkkkpkkkkW',
      'WpppppppppW',
      'WppmmmmmppW',
      'WppmmmmmppW',
      'WpppppppppW',
      'WWWWWDWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'healer', x: 5, y: 4, facing: 'down' },
      { kind: 'npc', id: 'coach', x: 9, y: 5, facing: 'left' },
      { kind: 'npc', id: 'visitor', x: 1, y: 6, facing: 'right' },
      { kind: 'npc', id: 'resident', x: 9, y: 7, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 1,
        y: 8,
        text: 'Stove lit day and night. Climbers rest first, boast after.',
      },
    ],
  }),
);
