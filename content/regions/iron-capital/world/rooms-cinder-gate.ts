/**
 * cinder-gate: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `cinder-gate-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import type { TownTrigger } from '../../../_lib/townsfolk';

/** The extra interiors' area ids. */
export const CINDER_GATE_ROOM_AREAS: readonly string[] = [];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const CINDER_GATE_ROOM_FOLK: readonly TownTrigger[] = [];
