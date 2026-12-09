/** Harrowhaven mending house (track TOWNLIFE-fjord): the harbour mending house: wide and bright, a fountain spring behind the desk, benches for the hall’s challengers. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'harrowhaven-mending-house',
    town: 'harrowhaven',
    townWarp: 'mending-door',
    name: 'Harrowhaven mending house',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WPfffffQQffffPW',
      'WfffffffffffffW',
      'WkkkkkkkfkkkkkW',
      'WfffffffffffffW',
      'WSfffmmmmmffffW',
      'WSfffmmmmmffffW',
      'WfffffffffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'healer', x: 8, y: 4, facing: 'down' },
      { kind: 'npc', id: 'visitor', x: 3, y: 6, facing: 'right' },
      { kind: 'npc', id: 'coach', x: 13, y: 6, facing: 'left' },
      { kind: 'npc', id: 'resident', x: 11, y: 7, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 2,
        y: 8,
        text: 'Hall challengers rest free. Wet boots by the door, please.',
      },
    ],
  }),
);
