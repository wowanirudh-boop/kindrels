/** Climbers’ hut (track TOWNLIFE-fjord): the climbers’ hut: ropes on the wall, a practice rail, a stove and sleeping mats. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'pinecrest-hut',
    town: 'pinecrest',
    townWarp: 'hut-door',
    name: 'Climbers’ hut',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WFFFFpppp!ppW',
      'WpppppppppppW',
      'WSSppppppmmmW',
      'WppppppppmmmW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'hut-warden', x: 6, y: 3, facing: 'down' },
      {
        kind: 'sign',
        id: 'notice',
        x: 5,
        y: 5,
        text: 'Climbing wall. Ropes back on the hook. Tea is free if you wash the cup.',
      },
    ],
  }),
);
