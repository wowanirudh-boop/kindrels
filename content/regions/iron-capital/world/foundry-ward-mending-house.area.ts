/**
 * Foundry Ward's mending house (track TOWNLIFE-iron-capital): a brick room off the west gate,
 * cooled by troughs piped warm from the Great Foundry. The tiled front with the troughs and
 * the stove sits behind the healer's desk; the shift workers' benches line the back wall by
 * the door, so a whole crew can sit between battles.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'foundry-ward',
    name: 'Foundry Ward',
    rows: [
      'BBBBBBBBBBBBB',
      'BBBBBBBBBBBBB',
      'BtQQttbttQQtB',
      'BtttttttttttB',
      'BtttKKfKKtttB',
      'BfffffffffffB',
      'BfffffffffffB',
      'BmmmfffffmmmB',
      'BfffffffffffB',
      'BBBBBBDBBBBBB',
    ],
    healer: { x: 6, y: 4 },
    folk: [
      { x: 1, y: 7, facing: 'right' },
      { x: 11, y: 7, facing: 'left' },
    ],
    coach: { x: 10, y: 5, facing: 'left' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'cooling-trough',
        x: 1,
        y: 3,
        text: 'Cooling troughs, piped from the Great Foundry. The water comes out warm all year.',
      },
    ],
  }),
);
