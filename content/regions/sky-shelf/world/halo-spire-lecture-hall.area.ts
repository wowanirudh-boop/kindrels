/** Halo Spire: the academy’s lecture hall: benches, a dais and Astra crystals. (track TOWNLIFE-sky-shelf) */
import { defineArea } from '../../../_lib';
import { homeRoom, SKY_SHELF_HOMES } from './interiors';

const HOME = SKY_SHELF_HOMES['halo-spire'];

export const AREA = defineArea(
  homeRoom({
    id: HOME.area,
    town: 'halo-spire',
    back: HOME.door,
    name: 'Academy lecture hall',
    tint: { floor: 0xe8e8f4, wall: 0xb0a8d0, mat: 0x7a5ab0 },
    ground: [
      'WWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WcffffvvvfffffcW',
      'WffffffvfffffffW',
      'WffffffffffffffW',
      'WfSSSSfffSSSSffW',
      'WffffffffffffffW',
      'WfSSSSfffSSSSffW',
      'WffffffffffffffW',
      'WWWWWWWDWWWWWWWW',
    ],
    people: [
      { id: 'lecturer', x: 7, y: 3, facing: 'down' },
      { id: 'academy-student', x: 12, y: 6, facing: 'left' },
    ],
    signs: [
      {
        id: 'lecture-board',
        x: 3,
        y: 3,
        text: 'Today: “Change in hours, not seasons.” Someone has added a question mark.',
      },
    ],
  }),
);
