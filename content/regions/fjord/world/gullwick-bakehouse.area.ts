/** Gran Hilde’s bake-house (track TOWNLIFE-fjord): gran Hilde’s bake-house: two ovens, a flour table and the smell of fish buns. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'gullwick-bakehouse',
    town: 'gullwick',
    townWarp: 'bakehouse-door',
    name: 'Gran Hilde’s bake-house',
    ground: ['WWWWWWWWW', 'WWWWWWWWW', 'W!!fffSSW', 'WfffffffW', 'WkkfffffW', 'WffffffPW', 'WWWWDWWWW'],
    objects: [
      { kind: 'npc', id: 'baker-apprentice', x: 5, y: 3, facing: 'down' },
      { kind: 'sign', id: 'notice', x: 1, y: 5, text: 'Fish buns: one mark. Two for a hall master.' },
    ],
  }),
);
