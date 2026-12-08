/**
 * The Assembly reading rooms (track TOWNLIFE-iron-capital): the old debating hall facing the
 * clock tower. The Speaker's table across the top, benches in two blocks either side of the
 * carpeted aisle, a petitions board, and an old map of the city when it was three districts.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'old-quarter-assembly-rooms',
    name: 'Assembly reading rooms',
    rows: [
      'BBBBBBBBBBBBBBB',
      'BovvvSSSSSvvvoB',
      'BvvvvvvvvvvvvvB',
      'BKKKKKvavKKKKKB',
      'BvvvvvvavvvvvvB',
      'BKKKKKvavKKKKKB',
      'BvvvvvvavvvvvvB',
      'BovvvvvavvvvvoB',
      'BBBBBBBDBBBBBBB',
    ],
    back: { areaId: 'old-quarter', warpId: 'assembly-door' },
    people: [
      { id: 'assembly-clerk', x: 11, y: 2, facing: 'down' },
      { id: 'assembly-reader', x: 3, y: 4, facing: 'up' },
    ],
    signs: [
      {
        id: 'petitions-board',
        x: 13,
        y: 4,
        text: 'Petitions board. Most sheets are blank. One asks for the draw to be read in public.',
      },
      {
        id: 'three-districts-map',
        x: 1,
        y: 2,
        text: 'An old map: the city as three districts, Forge, Canal and Quarter, each with a seat.',
      },
    ],
  }),
);
