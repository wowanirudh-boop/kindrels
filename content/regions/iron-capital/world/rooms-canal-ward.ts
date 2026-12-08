/**
 * canal-ward: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `canal-ward-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');

/** The extra interiors' area ids. */
export const CANAL_WARD_ROOM_AREAS: readonly string[] = ['canal-ward-lock-house', 'canal-ward-boat-shed'];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const CANAL_WARD_ROOM_FOLK: readonly TownTrigger[] = [
  // Lock Nine's lock house.
  T.folk('canal-ward-lock-house', 'lockhouse-clerk', 'Lock clerk Ota', [
    ['Every boat through Lock Nine goes in my book.', 'Two this week. Two!'],
    ['The inspector sealed the lower gate lever.', 'Vesna could cut the wire. She’s too careful.'],
  ]),
  // The boat shed on the south-west island.
  T.folk('canal-ward-boat-shed', 'boatwright', 'Boatwright Mira', [
    ['That reed skiff on the quay came off my slip.', 'Light as a basket. It will float you to the port.'],
    ['The Ministry took three of my hulls for the Iron Fleet.', 'Paid in stamps. You can’t eat stamps.'],
  ]),
  T.folk('canal-ward-boat-shed', 'shed-apprentice', 'Apprentice Pavel', [
    ['I tar the seams. It smells awful.', 'Mira says you stop noticing. She is lying.'],
    ['My Kindrel sleeps in the shavings.', 'If the draw comes for her, I’ll hide her under a hull.'],
  ]),
];
