/** Harrowhaven store (track TOWNLIFE-fjord): the chandlery: a long room of rope and crates with the counter along the west side and a hoist in the corner. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';
import { FJORD_STORE_BUYER } from './store-buyer';

export const AREA = defineArea(
  fjordRoom({
    id: 'harrowhaven-store',
    town: 'harrowhaven',
    townWarp: 'store-door',
    name: 'Harrowhaven store',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WSSSSppppppCppW',
      'WpppppppppppppW',
      'WpppppppppppppW',
      'WcccpccccppSppW',
      'WppppppppppSppW',
      'WpppmmmmpppSppW',
      'WWWWWWWDWWWWWWW',
    ],
    objects: [
      {
        kind: 'sign',
        id: 'notice',
        x: 13,
        y: 3,
        text: 'Chandler. Rope, orbs, salves. Ferry prices until the ferry runs.',
      },
      { kind: 'npc', id: 'shop-clerk', x: 4, y: 5, facing: 'down' },
      { kind: 'npc', id: FJORD_STORE_BUYER, x: 2, y: 7, facing: 'up' },
      { kind: 'npc', id: 'shopper', x: 13, y: 7, facing: 'up' },
    ],
  }),
);
