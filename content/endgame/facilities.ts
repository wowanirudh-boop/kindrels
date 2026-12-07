/**
 * Post-game battle facilities (design document §23 v0.45: original dedicated venues with their
 * own competitive formats and rules). The formats, rewards and identities are OPEN in the
 * design document; this is the first facility, built end to end, and the shape the others
 * will take. Facility battles never move money (owner answer M6; T28); rewards are items that
 * cannot be sold (held items are shop goods, manuals are never traded), granted the first time
 * a run reaches each streak.
 */
import type { FacilityDef } from '../../src/contracts/endgame';
import { itemId } from '../../src/contracts/ids';

/**
 * The Horizon Spire: a singles streak. Three Kindrels, no legendaries, no family twice, all at
 * level 420 (inside the global band, 380–460), a full heal between battles. Sets of seven; the
 * opponents grow from contender to world-class every set.
 */
export const HORIZON_SPIRE: FacilityDef = Object.freeze({
  id: 'horizon-spire',
  name: 'Horizon Spire',
  venue: null,
  format: 'singles',
  entrySize: 3,
  opponentSize: 3,
  levelRule: Object.freeze({ kind: 'fixed', level: 420 }),
  setLength: 7,
  recovery: 'full',
  bansLegendaries: true,
  uniqueFamilies: true,
  aiTierBySet: Object.freeze([2, 3, 3, 4]),
  roleBySet: Object.freeze(['entrantC', 'entrantB', 'entrantA', 'entrantS']),
  rewards: Object.freeze([
    { streak: 7, itemId: itemId('weighted-band'), count: 1 },
    { streak: 14, itemId: itemId('focus-prism'), count: 1 },
    { streak: 21, itemId: itemId('manual-wildwood-rite'), count: 1 },
    { streak: 35, itemId: itemId('manual-radiant-mend'), count: 1 },
    { streak: 49, itemId: itemId('manual-canopy-beam'), count: 1 },
  ]),
}) as FacilityDef;

/** Every facility, by id. */
export const FACILITIES: readonly FacilityDef[] = Object.freeze([HORIZON_SPIRE]);
