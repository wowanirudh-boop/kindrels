/** Undershore: the net loft over the boardwalk, hung with nets. (track TOWNLIFE-sky-shelf) */
import { defineArea } from '../../../_lib';
import { homeRoom, SKY_SHELF_HOMES } from './interiors';

const HOME = SKY_SHELF_HOMES.undershore;

export const AREA = defineArea(
  homeRoom({
    id: HOME.area,
    town: 'undershore',
    back: HOME.door,
    name: 'Net loft',
    tint: { floor: 0xc8b494, wall: 0x7a8a9a, mat: 0x3a7a8a },
    ground: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WFFFwwwwFFFW',
      'WwwwwwwwwwwW',
      'WSwwwwwwwwSW',
      'WwwwwmmwwwwW',
      'WwwwwwwwwwwW',
      'WWWWWWDWWWWW',
    ],
    people: [{ id: 'net-maker', x: 4, y: 4, facing: 'down' }],
    signs: [
      {
        id: 'net-tally',
        x: 9,
        y: 3,
        text: 'Catch tally. Fewer fish since the carts began. Dust in the water.',
      },
    ],
  }),
);
