/** Beaconholm lighthouse (track TOWNLIFE-fjord): the lamp room of the lighthouse: the great lens and four empty perches where the beacon Kindrels slept. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'beaconholm-lighthouse',
    town: 'beaconholm',
    townWarp: 'lighthouse-door',
    name: 'Beaconholm lighthouse',
    ground: ['WWWWWWWWW', 'WWWWWWWWW', 'WeeLLLeeW', 'WeeLLLeeW', 'WFeeeeeFW', 'WeeeeeeeW', 'WWWWDWWWW'],
    objects: [
      { kind: 'npc', id: 'lamp-apprentice', x: 2, y: 5, facing: 'up' },
      {
        kind: 'sign',
        id: 'notice',
        x: 6,
        y: 5,
        text: 'The roost. Four empty perches behind the great lens.',
      },
    ],
  }),
);
