/** Ketil’s smithy (track TOWNLIFE-fjord): smith Ketil’s forge: the hearth, the anvil, ore from the mine, and the crest moulds on the wall. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'beaconholm-smithy',
    town: 'beaconholm',
    townWarp: 'smithy-door',
    name: 'Ketil’s smithy',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'W!!EEOOEEEW',
      'WEEEAEEEEEW',
      'WEEEEEEEEEW',
      'WSSEEEEEEEW',
      'WWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'smith-apprentice', x: 8, y: 3, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 7,
        y: 5,
        text: 'The crest moulds. Six shapes, one for each hall of the isles.',
      },
    ],
  }),
);
