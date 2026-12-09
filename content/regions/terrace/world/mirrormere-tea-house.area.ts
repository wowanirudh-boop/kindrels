/** The tea house by the pond: a long counter, stoves at both ends, floor mats. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'mirrormere-tea-house',
    name: 'Mirrormere tea house',
    back: { area: 'mirrormere', warp: 'teahouse-door' },
    ground: [
      'WWWWWWWWWWWW',
      'WbSSffffSSbW',
      'WffffffffffW',
      'WkkkkfkkkkkW',
      'WffffffffffW',
      'WfmmffffmmfW',
      'WfmmffffmmfW',
      'WWWWWDWWWWWW',
    ],
    objects: [
      person('tea-brewer', 5, 3, 'down'),
      person('tea-guest', 4, 5, 'right'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 10,
        y: 4,
        text: 'Butter tea, salt tea, smoke tea. Nothing sweet. Mirrormere is honest.',
      },
    ],
  }),
);
