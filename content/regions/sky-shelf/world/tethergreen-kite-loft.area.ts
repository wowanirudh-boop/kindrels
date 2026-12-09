/** Tethergreen: the kite maker’s loft: kites on every wall. (track TOWNLIFE-sky-shelf) */
import { defineArea } from '../../../_lib';
import { homeRoom, SKY_SHELF_HOMES } from './interiors';

const HOME = SKY_SHELF_HOMES.tethergreen;

export const AREA = defineArea(
  homeRoom({
    id: HOME.area,
    town: 'tethergreen',
    back: HOME.door,
    name: 'Kite loft',
    tint: { floor: 0xe8dcc0, wall: 0xc8b490, mat: 0x8cb070 },
    ground: [
      'WWWWWWWWWW',
      'WWWWWWWWWW',
      'WRffSSfRfW',
      'WffffffffW',
      'WffffffffW',
      'WmmmffffPW',
      'WffffffffW',
      'WWWDWWWWWW',
    ],
    people: [{ id: 'kite-maker', x: 5, y: 4, facing: 'down' }],
    signs: [
      {
        id: 'kite-plans',
        x: 8,
        y: 3,
        text: 'Kite plans, pinned up. Each one has a longer string than the last.',
      },
    ],
  }),
);
