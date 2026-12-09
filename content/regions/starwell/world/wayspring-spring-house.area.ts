/**
 * The spring keeper's house in Wayspring (track TOWNLIFE-starwell): built into the courtyard's
 * north wall over the spring's old well shaft. The well stone carries a scratch for every dry
 * year; the keeper's mother has kept the count for sixty of them.
 */
import { defineArea } from '../../../_lib';
import { landmarkRoom } from './interiors';

export const AREA = defineArea(
  landmarkRoom('wayspring', {
    id: 'wayspring-spring-house',
    name: 'Spring keeper’s house',
    door: 'spring-house-door',
    ground: [
      '###########',
      '#P..ppp..S#',
      '#...ppp...#',
      '#.........#',
      '#uuu...S..#',
      '#uuu......#',
      '#.........#',
      '#####E#####',
    ],
    npcs: [
      { id: 'spring-elder', x: 8, y: 3, facing: 'left' },
      { id: 'house-cat-keeper', x: 2, y: 5, facing: 'right' },
    ],
    signs: [
      {
        id: 'well-marks',
        x: 7,
        y: 2,
        text: 'Scratches on the well stone, one for every dry year. This year’s is the lowest yet.',
      },
    ],
  }),
);
