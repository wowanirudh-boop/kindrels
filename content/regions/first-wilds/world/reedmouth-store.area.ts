/** Reedmouth's store (track TOWNLIFE-first-wilds): a wide chandlery on stilts, rope and floats on the walls, fish-smoke in the boards. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('reedmouth', 'Reedmouth', {
    floor: 'b',
    rows: [
      'WWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWW',
      'WNNSbbbbbbbbSNNW',
      'WbbbbbbbbbbbbbbW',
      'Wbbkkkkk1kkkkbbW',
      'WbbbbbbbbbbbbbbW',
      'WS6bbbbmmbbb2bSW',
      'W5bbbbbmmbbbbbbW',
      'WWWWWWWDWWWWWWWW',
    ],
    people: [{ id: 'reedmouth-rope-seller', facing: 'right' }],
  }),
);
