/** Beaconholm mending house (track TOWNLIFE-fjord): a stone house on the cliff: lamps in the corners, pillars, a cold-water spring. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'beaconholm-mending-house',
    town: 'beaconholm',
    townWarp: 'mending-door',
    name: 'Beaconholm mending house',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WlXeeQQQeeXlW',
      'WeeeeeeeeeeeW',
      'WkkkkkekkkkkW',
      'WeeeeeeeeeeeW',
      'WeeemmmmmeeeW',
      'WeeemmmmmeeeW',
      'WeeeeeeeeeeeW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'healer', x: 6, y: 4, facing: 'down' },
      { kind: 'npc', id: 'visitor', x: 1, y: 6, facing: 'right' },
      { kind: 'npc', id: 'coach', x: 11, y: 6, facing: 'left' },
      { kind: 'npc', id: 'resident', x: 10, y: 7, facing: 'left' },
      { kind: 'sign', id: 'notice', x: 1, y: 8, text: 'Lamps lit inside, even when the tower is dark.' },
    ],
  }),
);
