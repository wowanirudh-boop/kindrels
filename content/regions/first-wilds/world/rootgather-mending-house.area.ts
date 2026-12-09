/** Rootgather's mending house (track TOWNLIFE-first-wilds): a moss-floored hall held up by living roots, flowerbeds by the spring. */
import { defineArea } from '../../../_lib';
import { careRoom } from './interiors';

export const AREA = defineArea(
  careRoom('rootgather', 'Rootgather', {
    floor: 'g',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WYgPgQQQgPgYW',
      'WgggggggggggW',
      'WYdddd1ddddYW',
      'WgggggggggggW',
      'W2ggmmmmmgg4W',
      'WYgggmmmgggYW',
      'W5ggggggg3ggW',
      'WWWWWWDWWWWWW',
    ],
  }),
);
