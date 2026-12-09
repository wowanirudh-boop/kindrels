/**
 * foundry-ward: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `foundry-ward-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');

/** The extra interiors' area ids. */
export const FOUNDRY_WARD_ROOM_AREAS: readonly string[] = [
  'foundry-ward-casting-floor',
  'foundry-ward-tenement',
];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const FOUNDRY_WARD_ROOM_FOLK: readonly TownTrigger[] = [
  // The Great Foundry's casting floor.
  T.folk('foundry-ward-casting-floor', 'casting-foreman', 'Foreman Brandt', [
    ['Draw week. Half my crew got letters.', 'The other half work both shifts.'],
    ['The Ministry wants the same tonnage either way.', 'Mind the channel. It does not forgive.'],
  ]),
  T.folk('foundry-ward-casting-floor', 'casting-pourer', 'Pourer Agata', [
    ['We pour rails, plates and fleet rivets.', 'Mostly fleet rivets, lately.'],
    ['My Kindrel keeps the furnace mouth hot.', 'If the draw takes her, I don’t know who will.'],
  ]),
  // Hela's family's tenement.
  T.folk('foundry-ward-tenement', 'tenement-grandmother', 'Grandma Ludmila', [
    ['Hela hung Bolt’s tag by the door.', 'So she’ll see it every time she goes to work.'],
    ['There has been a draw every year since I was a girl.', 'It never gets easier.'],
  ]),
  T.folk('foundry-ward-tenement', 'tenement-jana', 'Jana', [
    ['Bolt is mine. Well, she was.', 'She used to sleep right here, on my bed.'],
    ['Irma still sets out her bowl.', 'I don’t have the heart to stop her.'],
  ]),
];
