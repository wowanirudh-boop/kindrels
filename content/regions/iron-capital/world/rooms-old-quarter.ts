/**
 * old-quarter: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `old-quarter-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');

/** The extra interiors' area ids. */
export const OLD_QUARTER_ROOM_AREAS: readonly string[] = [
  'old-quarter-clock-tower',
  'old-quarter-assembly-rooms',
];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const OLD_QUARTER_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk('old-quarter-clock-tower', 'tower-apprentice', 'Apprentice Mira', [
    ['The keeper lets me oil the small gears.', 'The big ones are his.'],
    ['If the horn ever sounds, every district hears it at once.', 'That was the old rule.'],
  ]),
  T.folk('old-quarter-assembly-rooms', 'assembly-clerk', 'Clerk Matej', [
    ['Under the old rule, three districts each sent a voice.', 'Forge, Canal and Quarter.'],
    ['The Speaker kept the balance between them.', 'Now the Marshal sends orders, and we file them.'],
  ]),
  T.folk('old-quarter-assembly-rooms', 'assembly-reader', 'Reader Oskar', [
    ['I read the old debates. Somebody should.'],
    ['Speaker Fisk sat on this bench as a girl.', 'She told me so herself.'],
  ]),
];
