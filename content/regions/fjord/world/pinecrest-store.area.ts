/** Pinecrest store (track TOWNLIFE-fjord): a narrow forest store with the counter in the north-east corner and pine-cone baskets. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';
import { FJORD_STORE_BUYER } from './store-buyer';

export const AREA = defineArea(
  fjordRoom({
    id: 'pinecrest-store',
    town: 'pinecrest',
    townWarp: 'store-door',
    name: 'Pinecrest store',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSSSppPPPpW',
      'WpppppppppW',
      'WpppccccppW',
      'WSppppppppW',
      'WSppmmmpppW',
      'WWWWWDWWWWW',
    ],
    objects: [
      {
        kind: 'sign',
        id: 'notice',
        x: 1,
        y: 4,
        text: 'Pine store. Resin, rope, orbs. Grapple lines at the hut, free.',
      },
      { kind: 'npc', id: 'shop-clerk', x: 8, y: 4, facing: 'down' },
      { kind: 'npc', id: FJORD_STORE_BUYER, x: 3, y: 6, facing: 'up' },
      { kind: 'npc', id: 'shopper', x: 8, y: 6, facing: 'up' },
    ],
  }),
);
