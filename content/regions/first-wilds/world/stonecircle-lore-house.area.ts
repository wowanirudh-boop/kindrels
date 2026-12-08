/** The lore house (track TOWNLIFE-first-wilds): Tale-keeper Orsolya's house of stories, the old bones on show and the tellers' rug before the hearth. */
import { defineArea } from '../../../_lib';
import { homeRoom } from './interiors';

export const AREA = defineArea(
  homeRoom('stonecircle-lore-house', 'stonecircle', 'lore-door', 'Stonecircle lore house', {
    floor: 'f',
    rows: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WZZfffBfffKKKfW',
      'WfffffffffffffW',
      'WSffrrrrrrrffSW',
      'WSffrr6rrrrffSW',
      'WfffrrrrrrrfffW',
      'WZf8ffffffff7fW',
      'WWWWWWWDWWWWWWW',
    ],
    people: [
      { id: 'stonecircle-tale-keeper', facing: 'down' },
      { id: 'stonecircle-lore-listener', facing: 'left' },
    ],
    sign: 'The bones on the wall came from the Fossil Cliffs. The stories came from everywhere.',
  }),
);
