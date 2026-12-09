/** Northsound mending house (track TOWNLIFE-fjord): the arena town’s mending house: pillars, banners, a three-basin spring, benches for entrants. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'northsound-mending-house',
    town: 'northsound',
    townWarp: 'mending-door',
    name: 'Northsound mending house',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WPXfffQQQfffXPW',
      'WfffffffffffffW',
      'WkkkkkkkfkkkkkW',
      'WfffffffffffffW',
      'WSfffmmmmmffffW',
      'WSffffmmmfffffW',
      'WfffffffffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'healer', x: 8, y: 4, facing: 'down' },
      { kind: 'npc', id: 'visitor', x: 3, y: 6, facing: 'right' },
      { kind: 'npc', id: 'coach', x: 12, y: 6, facing: 'left' },
      { kind: 'npc', id: 'resident', x: 12, y: 7, facing: 'left' },
      { kind: 'sign', id: 'notice', x: 1, y: 8, text: 'Championship rest rota: everyone, any time, free.' },
    ],
  }),
);
