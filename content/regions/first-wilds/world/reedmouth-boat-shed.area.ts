/** The boat shed (track TOWNLIFE-first-wilds): a new hull half-built on its stocks, nets and floats on the walls; the only boat left in Reedmouth. */
import { defineArea } from '../../../_lib';
import { homeRoom } from './interiors';

export const AREA = defineArea(
  homeRoom('reedmouth-boat-shed', 'reedmouth', 'shed-door', 'Reedmouth boat shed', {
    floor: 'b',
    rows: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WNNbbbbbbbbbNNW',
      'WbbbbSSSSSbbbbW',
      'WbbbSSSSSSSbbbW',
      'Wbb6bSSSSSbb7bW',
      'WbbbbbbbbbbbbbW',
      'WK8bbbbbbbbbbKW',
      'WWWWWWWDWWWWWWW',
    ],
    people: [
      { id: 'reedmouth-boat-builder', facing: 'right' },
      { id: 'reedmouth-builder-kid', facing: 'left' },
    ],
    sign: 'One hull at a time. The fleet can have the rest.',
  }),
);
