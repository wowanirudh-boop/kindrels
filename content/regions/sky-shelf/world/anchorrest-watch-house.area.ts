/** Anchorrest: the Wardens’ guild room: the map table and the sink ledger. (track TOWNLIFE-sky-shelf) */
import { defineArea } from '../../../_lib';
import { homeRoom, SKY_SHELF_HOMES } from './interiors';

const HOME = SKY_SHELF_HOMES.anchorrest;

export const AREA = defineArea(
  homeRoom({
    id: HOME.area,
    town: 'anchorrest',
    back: HOME.door,
    name: 'Wardens’ watch-house',
    tint: { floor: 0xd8d0c4, wall: 0x8a8296, mat: 0xa05a4a },
    ground: [
      'WWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WSSSffffffffSSSW',
      'WffffffffffffffW',
      'WffffSSSSSSffffW',
      'WffffSSSSSSffffW',
      'WffffffffffffffW',
      'WIffffffffffffIW',
      'WWWWWWWDWWWWWWWW',
    ],
    people: [
      { id: 'watch-sergeant', x: 7, y: 3, facing: 'down' },
      { id: 'ledger-clerk', x: 13, y: 6, facing: 'left' },
    ],
    signs: [
      {
        id: 'sink-ledger',
        x: 2,
        y: 3,
        text: 'The sink ledger. Each month’s drop in a neat column. The column grows.',
      },
      {
        id: 'map-table',
        x: 11,
        y: 6,
        text: 'A map of the Shelf. Pins mark every island. Some pins have fallen out.',
      },
    ],
  }),
);
