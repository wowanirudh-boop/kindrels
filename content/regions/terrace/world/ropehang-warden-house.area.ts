/** The old bridge warden’s house on stilts over the gorge, his readings on the shelf. (track TOWNLIFE-terrace, `./rooms.ts`). */
import { defineArea } from '../../../_lib';
import { person, room } from './rooms';

export const AREA = defineArea(
  room({
    id: 'ropehang-warden-house',
    name: 'Warden’s stilt house',
    back: { area: 'ropehang', warp: 'warden-door' },
    ground: ['WWWWWWWW', 'WSgbggSW', 'WggggggW', 'WgmmggxW', 'WggggggW', 'WWDWWWWW'],
    objects: [
      person('retired-warden', 5, 2, 'down'),
      {
        kind: 'sign',
        id: 'room-detail',
        x: 4,
        y: 4,
        text: 'A ledger of dam readings, forty years of them. The last pages are red.',
      },
    ],
  }),
);
