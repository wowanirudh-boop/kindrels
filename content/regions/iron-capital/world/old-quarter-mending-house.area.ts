/**
 * The Old Quarter's mending house (track TOWNLIFE-iron-capital): an old stone vault with a
 * pillared nave. Braziers in the back corners and the washing basin between them; the desk runs
 * the width of the room, and the mat lies between the pillars. A list of the tower's chimes is
 * kept on the back wall, so the night nurse knows the hour.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'old-quarter',
    name: 'Old Quarter',
    rows: [
      'BBBBBBBBBBBB',
      'BbvvvQQvvvbB',
      'BvvvvvvvvvvB',
      'BKKKKvKKKKKB',
      'BvvvvvvvvvvB',
      'BovvmmmmvvoB',
      'BvvvmmmmvvvB',
      'BovvvvvvvvoB',
      'BBBBBDBBBBBB',
    ],
    healer: { x: 5, y: 3 },
    folk: [
      { x: 2, y: 6, facing: 'right' },
      { x: 9, y: 4, facing: 'left' },
    ],
    coach: { x: 9, y: 6, facing: 'left' },
    signs: [
      { id: 'notice', x: 1, y: 4, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'chime-list',
        x: 9,
        y: 2,
        text: 'The tower’s chimes, written out by hand: one for the quarter hour, four for the hour.',
      },
    ],
  }),
);
