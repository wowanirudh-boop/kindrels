/** Emberroot's store (track TOWNLIFE-first-wilds): a deep smithy shop, kiln-fired orbs on the shelves and a fire bowl by the counter. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('emberroot', 'Emberroot', {
    floor: 'e',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WSSSSeeeSSSSW',
      'WeeeeeeeeeeeW',
      'WBkkkkk1kkkBW',
      'WeeeeeeeeeeeW',
      'WSeeeeeeee6SW',
      'WSee2eerreeSW',
      'W5eeeeerreeeW',
      'WWWWWWWDWWWWW',
    ],
    people: [{ id: 'emberroot-orb-tester', facing: 'left' }],
  }),
);
