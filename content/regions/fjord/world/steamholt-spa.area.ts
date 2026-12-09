/** Steamholt bathhouse (track TOWNLIFE-fjord): the bathhouse: Kindrel pools on one side, people pools on the other, towels between. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'steamholt-spa',
    town: 'steamholt',
    townWarp: 'spa-door',
    name: 'Steamholt bathhouse',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WssssfffssssW',
      'WssssfffssssW',
      'WfffffffffffW',
      'WPfffffffffPW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'bath-keeper-gunhild', x: 5, y: 4, facing: 'down' },
      { kind: 'npc', id: 'soaking-miner', x: 11, y: 4, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 9,
        y: 5,
        text: 'Kindrel pools left, people pools right. No mixing. Mostly.',
      },
    ],
  }),
);
