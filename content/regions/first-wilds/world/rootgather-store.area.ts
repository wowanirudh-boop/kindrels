/** Rootgather's store (track TOWNLIFE-first-wilds): a seed-and-salve shop under a root arch, herbs drying over the counter. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('rootgather', 'Rootgather', {
    floor: 'g',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WPPSgggggSPPW',
      'WgggggggggggW',
      'WYkkk1kkkkkYW',
      'WgggggggggggW',
      'WSgg2gggg6gSW',
      'WYgggmmmgggYW',
      'W5gggmmmgggfW',
      'WWWWWDWWWWWWW',
    ],
    people: [{ id: 'rootgather-seed-sorter', facing: 'left' }],
  }),
);
