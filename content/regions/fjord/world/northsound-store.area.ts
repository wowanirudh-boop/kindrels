/** Northsound store (track TOWNLIFE-fjord): the arena store: tall shelves, a crowd counter, bunting over the door. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';
import { FJORD_STORE_BUYER } from './store-buyer';

export const AREA = defineArea(
  fjordRoom({
    id: 'northsound-store',
    town: 'northsound',
    townWarp: 'store-door',
    name: 'Northsound store',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WSSSSfffSSSSW',
      'WfffffffffffW',
      'WccccccfccccW',
      'WfffffffffffW',
      'WSfffmmmffffW',
      'WSffffmfffffW',
      'WfffffffffffW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'shop-clerk', x: 7, y: 4, facing: 'down' },
      { kind: 'npc', id: FJORD_STORE_BUYER, x: 4, y: 6, facing: 'up' },
      { kind: 'npc', id: 'shopper', x: 10, y: 6, facing: 'up' },
      { kind: 'sign', id: 'notice', x: 1, y: 8, text: 'Arena store. Bracket week: salves by the crate.' },
    ],
  }),
);
