/** The root-singer's house (track TOWNLIFE-first-wilds): a hollow between buttress roots, moss underfoot, a listening cup grown into the far wall. */
import { defineArea } from '../../../_lib';
import { homeRoom } from './interiors';

export const AREA = defineArea(
  homeRoom('rootgather-root-house', 'rootgather', 'root-door', 'The root-singer’s house', {
    floor: 'g',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WYYgPPQPPgYYW',
      'WYgggggggggYW',
      'Wgggg6gggggPW',
      'WggrrrrrgggPW',
      'WYgrrrrrgg7YW',
      'W8gggggggggYW',
      'WWWWWWDWWWWWW',
    ],
    people: [
      { id: 'rootgather-root-singer', facing: 'down' },
      { id: 'rootgather-singer-grandson', facing: 'left' },
    ],
    sign: 'Hush. The roots are talking.',
  }),
);
