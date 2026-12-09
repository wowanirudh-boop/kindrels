/** Sigga’s treehouse (track TOWNLIFE-fjord): wise woman Sigga’s treehouse: herb pots, a candle, jars of dried moss. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'pinecrest-sigga',
    town: 'pinecrest',
    townWarp: 'sigga-door',
    name: 'Sigga’s treehouse',
    ground: ['WWWWWWWWW', 'WWWWWWWWW', 'WPPppiPPW', 'WpppppppW', 'WSppppppW', 'WWWWDWWWW'],
    objects: [
      { kind: 'npc', id: 'sigga-grandson', x: 4, y: 3, facing: 'down' },
      {
        kind: 'sign',
        id: 'notice',
        x: 7,
        y: 4,
        text: 'Jars of dried moss, each labelled. One just says ‘for ghosts’.',
      },
    ],
  }),
);
