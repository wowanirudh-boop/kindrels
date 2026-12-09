/** The kiln forge (track TOWNLIFE-first-wilds): Kiln-smith Doro's smithy on the lava bank, two kilns, the anvil stones and the orb-moulds on the bench. */
import { defineArea } from '../../../_lib';
import { homeRoom } from './interiors';

export const AREA = defineArea(
  homeRoom('emberroot-forge', 'emberroot', 'forge-door', 'Emberroot kiln forge', {
    floor: 'e',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WBBeeSSSeeBBW',
      'WeeeeeeeeeeeW',
      'WeKKee6eeKKeW',
      'WeeeeeeeeeeeW',
      'WSSeee7eeeSSW',
      'W8eeeeeeeeeeW',
      'WWWWWWDWWWWWW',
    ],
    people: [
      { id: 'emberroot-kiln-smith', facing: 'down' },
      { id: 'emberroot-forge-apprentice', facing: 'left' },
    ],
    sign: 'Orb-moulds cooling. Touch nothing that glows.',
  }),
);
