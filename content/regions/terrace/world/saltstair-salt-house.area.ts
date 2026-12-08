/** The salt house: boiling pans on the hearth, salt cakes stacked to dry. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'saltstair-salt-house',
    name: 'Saltstair salt house',
    back: { area: 'saltstair', warp: 'salthouse-door' },
    ground: [
      'WWWWWWWWWWWW',
      'WbbbggxxxxxW',
      'WggggggggggW',
      'WgxxggggxxgW',
      'WggggggggggW',
      'WSggggggggSW',
      'WWWWWWDWWWWW',
    ],
    objects: [
      person('salt-boiler', 2, 2, 'down'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 5,
        y: 4,
        text: 'Salt cakes, stamped with a stair. The town’s mark for six hundred years.',
      },
    ],
  }),
);
