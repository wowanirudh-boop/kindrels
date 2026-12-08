/**
 * old-quarter: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `old-quarter-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import type { TownTrigger } from '../../../_lib/townsfolk';

/** The extra interiors' area ids. */
export const OLD_QUARTER_ROOM_AREAS: readonly string[] = [];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const OLD_QUARTER_ROOM_FOLK: readonly TownTrigger[] = [];
