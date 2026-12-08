/** Wayhearth's mending house (track TOWNLIFE-first-wilds): a wide spring house, the village spring piped into twin pools behind the healer's desk. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('wayhearth', 'Wayhearth', {
    floor: 'f',
    rows: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WPOOOOOfOOOOOPW',
      'WfffffffffffffW',
      'Wdddddd1ddddddW',
      'WffffffffffffSW',
      'W2fmmmmmmmmf4SW',
      'W5fffffffffff3W',
      'WWWWWWWDWWWWWWW',
    ],
    notice: 'Spring water, warm all year. Rest is free; if your team falls, you wake up here.',
  }),
);
