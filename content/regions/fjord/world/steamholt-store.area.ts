/** Steamholt store (track TOWNLIFE-fjord): a wide, low spa shop: towel shelves, potted ferns, a long counter. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';
import { FJORD_STORE_BUYER } from './store-buyer';

export const AREA = defineArea(
  fjordRoom({
    id: 'steamholt-store',
    town: 'steamholt',
    townWarp: 'store-door',
    name: 'Steamholt store',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WPfSSfffffSSfPW',
      'WfffffffffffffW',
      'WfccccccfccccfW',
      'WfffffffffffffW',
      'WfffmmmfffffffW',
      'WWWWWWWDWWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'shop-clerk', x: 8, y: 4, facing: 'down' },
      { kind: 'sign', id: 'notice', x: 13, y: 3, text: 'Towels, tonics, orbs. Burn cream on the left.' },
      { kind: 'npc', id: FJORD_STORE_BUYER, x: 1, y: 6, facing: 'up' },
      { kind: 'npc', id: 'shopper', x: 10, y: 6, facing: 'up' },
    ],
  }),
);
