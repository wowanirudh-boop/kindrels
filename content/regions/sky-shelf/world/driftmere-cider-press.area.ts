/** Driftmere: the orchard’s cider press and its barrels. (track TOWNLIFE-sky-shelf) */
import { defineArea } from '../../../_lib';
import { homeRoom, SKY_SHELF_HOMES } from './interiors';

const HOME = SKY_SHELF_HOMES.driftmere;

export const AREA = defineArea(
  homeRoom({
    id: HOME.area,
    town: 'driftmere',
    back: HOME.door,
    name: 'Cider press',
    tint: { floor: 0xe4d8b8, wall: 0x8aa06a, mat: 0xc8783a },
    ground: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WnnffSSffPPW',
      'WnnffffffffW',
      'WffffffffffW',
      'WSSffffffSSW',
      'WffffffffffW',
      'WWWWWDWWWWWW',
    ],
    people: [{ id: 'cider-presser', x: 4, y: 4, facing: 'down' }],
    signs: [
      { id: 'press-note', x: 9, y: 4, text: 'Chalked on the press: “Academy order: 40 jugs. Unpaid.”' },
    ],
  }),
);
