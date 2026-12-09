/** Gullwick store (track TOWNLIFE-fjord): the net shed doubles as the store: net racks along the west wall, the counter across the middle. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';
import { FJORD_STORE_BUYER } from './store-buyer';

export const AREA = defineArea(
  fjordRoom({
    id: 'gullwick-store',
    town: 'gullwick',
    townWarp: 'store-door',
    name: 'Gullwick store',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WFFFppppSSSSW',
      'WpppppppppppW',
      'WpccccpccccpW',
      'WpppppppppppW',
      'WSpppmmmppppW',
      'WSppppmpppppW',
      'WWWWWWDWWWWWW',
    ],
    objects: [
      { kind: 'npc', id: 'shop-clerk', x: 6, y: 4, facing: 'down' },
      {
        kind: 'sign',
        id: 'notice',
        x: 11,
        y: 5,
        text: 'Net shed and store. Floats, orbs, salves. Ask about the gull post.',
      },
      { kind: 'npc', id: FJORD_STORE_BUYER, x: 3, y: 6, facing: 'up' },
      { kind: 'npc', id: 'shopper', x: 8, y: 7, facing: 'up' },
    ],
  }),
);
