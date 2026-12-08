/** Bracket office (track TOWNLIFE-fjord): the bracket office: shelves of past results, two writing desks. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'northsound-bracket',
    town: 'northsound',
    townWarp: 'bracket-door',
    name: 'Bracket office',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSSSSSSSSSW',
      'WfffffffffW',
      'WfSSfffSSfW',
      'WfffffffffW',
      'WWWWDWWWWWW',
    ],
    objects: [
      {
        kind: 'sign',
        id: 'notice',
        x: 9,
        y: 3,
        text: 'Results of every championship since the first. Chalk, then ink.',
      },
      { kind: 'npc', id: 'records-clerk', x: 5, y: 4, facing: 'down' },
    ],
  }),
);
