/** Boatwright’s shed (track TOWNLIFE-fjord): the boatwright’s shed: a skiff on the slip, a hoist, and planks drying along the wall. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'harrowhaven-boatshed',
    town: 'harrowhaven',
    townWarp: 'boatshed-door',
    name: 'Boatwright’s shed',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WCppFFFFppW',
      'Wppp=====pW',
      'Wppp=====pW',
      'WpppppppppW',
      'WWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'apprentice-sten', x: 2, y: 4, facing: 'right' },
      {
        kind: 'sign',
        id: 'notice',
        x: 8,
        y: 5,
        text: 'Reed skiffs, built to stand up in. Slow paddle, long life.',
      },
    ],
  }),
);
