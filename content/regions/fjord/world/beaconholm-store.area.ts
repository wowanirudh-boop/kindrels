/** Beaconholm store (track TOWNLIFE-fjord): the lamp store: empty oil racks, hanging wicks and a stone counter. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';
import { FJORD_STORE_BUYER } from './store-buyer';

export const AREA = defineArea(
  fjordRoom({
    id: 'beaconholm-store',
    town: 'beaconholm',
    townWarp: 'store-door',
    name: 'Beaconholm store',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WlSSeeeSSlW',
      'WeeeeeeeeeW',
      'WcccceccccW',
      'WeeeeeeeeeW',
      'WeemmmeeeeW',
      'WeeeeeeeeeW',
      'WWWWWDWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'shop-clerk', x: 5, y: 4, facing: 'down' },
      { kind: 'npc', id: FJORD_STORE_BUYER, x: 1, y: 6, facing: 'up' },
      { kind: 'npc', id: 'shopper', x: 8, y: 6, facing: 'up' },
      {
        kind: 'sign',
        id: 'notice',
        x: 1,
        y: 7,
        text: 'Lamp oil: sold out. Lamp wicks: plenty. Orbs: plenty.',
      },
    ],
  }),
);
