/** The mill: the wheel’s axle through the back wall, two millstones, sacks of flour. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'stepvale-mill',
    name: 'Stepvale mill',
    back: { area: 'stepvale', warp: 'mill-door' },
    ground: [
      'WWWWWWWWWWWW',
      'WwwxxggxxSSW',
      'WggggggggggW',
      'WgxxggggrrgW',
      'WggggggggggW',
      'WgggggggxxgW',
      'WggggggggggW',
      'WWDWWWWWWWWW',
    ],
    objects: [
      person('miller', 6, 4, 'left'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 5,
        y: 2,
        text: 'The millstones. A chalk note: the wheel ran backwards. Twice.',
      },
    ],
  }),
);
