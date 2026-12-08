/** Lattice: the stone haulers’ bunkhouse: rows of bunks round a brazier. (track TOWNLIFE-sky-shelf) */
import { defineArea } from '../../../_lib';
import { homeRoom, SKY_SHELF_HOMES } from './interiors';

const HOME = SKY_SHELF_HOMES.lattice;

export const AREA = defineArea(
  homeRoom({
    id: HOME.area,
    town: 'lattice',
    back: HOME.door,
    name: 'Haulers’ bunkhouse',
    tint: { floor: 0xc8ccd4, wall: 0x6a6070, mat: 0x4a6a9a },
    ground: [
      'WWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWW',
      'WmmfmmfmmfmmfW',
      'WffffffffffffW',
      'WSSffffbffffSW',
      'WffffffffffffW',
      'WmmfmmfmmfmmfW',
      'WffffffffffffW',
      'WWWWWWDWWWWWWW',
    ],
    people: [
      { id: 'hauler-ida', x: 3, y: 5, facing: 'right' },
      { id: 'bunk-hauler', x: 10, y: 7, facing: 'left' },
    ],
    signs: [
      {
        id: 'shift-board',
        x: 12,
        y: 3,
        text: 'Shift board: “Stone to the Works, dawn and dusk.” A name is crossed out.',
      },
    ],
  }),
);
