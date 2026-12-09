/** Steamholt mending house (track TOWNLIFE-fjord): the spa town’s mending house: two warm pools behind the desk, steam on the windows. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'steamholt-mending-house',
    town: 'steamholt',
    townWarp: 'mending-door',
    name: 'Steamholt mending house',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WsssfffffsssW',
      'WsssfffffsssW',
      'WkkkkkfkkkkkW',
      'WfffffffffffW',
      'WfffmmmmmfffW',
      'WfffmmmmmfffW',
      'WffffffffffPW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'healer', x: 6, y: 4, facing: 'down' },
      { kind: 'npc', id: 'visitor', x: 1, y: 6, facing: 'right' },
      { kind: 'npc', id: 'coach', x: 11, y: 6, facing: 'left' },
      { kind: 'npc', id: 'resident', x: 10, y: 7, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 1,
        y: 8,
        text: 'Warm pools for Kindrels. Please do not bathe in them yourself.',
      },
    ],
  }),
);
